import {
  updateCountryConfigurationSchema,
  type CreateCountryInput,
  type ListCountriesInput,
  type ResolveCountryQuery,
  type UpdateCountryConfigurationInput,
  type UpdateCountryInput,
  type UpdateCountryStatusInput,
  type CountryResolutionResponse,
} from '@cartiva/schemas/country';

import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { or } from '@prisma/orm-postgres/orm-client';

import { AppConfig } from '../config/config.module.js';
import { DatabaseService } from '../database/database.service.js';
import { CacheService } from '../redis/cache.service.js';

import { countryCacheKeys } from './country.cache-keys.js';

import { COUNTRY_EVENTS, COUNTRY_EVENTS_TOPIC } from '../outbox/outbox.constants.js';

@Injectable()
export class CountryService {
  private readonly logger = new Logger(CountryService.name);

  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,

    @Inject(CacheService)
    private readonly cacheService: CacheService,

    @Inject(AppConfig)
    private readonly config: AppConfig,
  ) {}

  private get countries() {
    return this.database.db.orm.public.Country;
  }

  // Create country

  async create(input: CreateCountryInput) {
    try {
      const country = await this.database.db.transaction(async (tx) => {
        const created = await tx.orm.public.Country.create(input);

        await tx.orm.public.OutboxEvent.create({
          topic: COUNTRY_EVENTS_TOPIC,
          eventType: COUNTRY_EVENTS.CREATED,
          aggregateId: created.id,
          payload: {
            countryCodes: [created.code],
          },
        });

        return created;
      });

      await this.invalidateCountryCache(country.code);

      return country;
    } catch (error) {
      if (error instanceof Error && 'sqlState' in error && error.sqlState === '23505') {
        throw new ConflictException({
          code: 'COUNTRY_ALREADY_EXISTS',
          message: 'A country with the provided ISO codes already exists',
        });
      }

      throw error;
    }
  }

  // Get countries with generation-based caching

  async findAll(input: ListCountriesInput) {
    if (input.search) {
      return this.findAllFromDatabase(input);
    }

    const generation = await this.cacheService.getGeneration(countryCacheKeys.listGeneration);

    if (!generation) {
      return this.findAllFromDatabase(input);
    }

    const key = countryCacheKeys.list(input, generation);

    return this.cacheService.getOrSet(
      key,
      () => this.findAllFromDatabase(input),
      this.config.env.CACHE_COUNTRY_LIST_TTL_SECONDS,
    );
  }

  // Get country by ID

  async findById(id: string) {
    const country = await this.countries.where({ id }).first();

    if (!country) {
      throw new NotFoundException({
        code: 'COUNTRY_NOT_FOUND',
        message: 'Country does not exist',
      });
    }

    return country;
  }

  // Get country by code

  async findByCode(code: string) {
    const country = await this.countries
      .where({
        code: code.trim().toUpperCase(),
      })
      .first();

    if (!country) {
      throw new NotFoundException({
        code: 'COUNTRY_NOT_FOUND',
        message: 'Country does not exist',
      });
    }

    return country;
  }

  // Update country

  async update(id: string, input: UpdateCountryInput) {
    const result = await this.database.db.transaction(async (tx) => {
      const countries = tx.orm.public.Country;
      const country = await countries.where({ id }).updateFirst(input);
      if (!country) {
        throw new NotFoundException({
          code: 'COUNTRY_NOT_FOUND',
          message: 'Country does not exist',
        });
      }

      await tx.orm.public.OutboxEvent.create({
        topic: COUNTRY_EVENTS_TOPIC,
        eventType: COUNTRY_EVENTS.UPDATED,
        aggregateId: country.id,
        payload: {
          countryCodes: [country.code],
        },
      });

      return country;
    });

    await this.invalidateCountryCache(result.code);

    return result;
  }

  // Update country configuration
  async updateConfiguration(id: string, input: UpdateCountryConfigurationInput) {
    return this.updateOperationalFields(id, input, COUNTRY_EVENTS.CONFIGURATION_UPDATED);
  }

  // Update country status
  async updateStatus(id: string, input: UpdateCountryStatusInput) {
    return this.updateOperationalFields(id, input, COUNTRY_EVENTS.STATUS_UPDATED);
  }

  // Resolve country

  async resolveCountry({
    country,
    language,
    platform,
  }: ResolveCountryQuery): Promise<CountryResolutionResponse> {
    const code = country.toLowerCase();

    const unavailable = {
      action: 'COUNTRY_UNAVAILABLE',
      country: code,
    } as const;

    const data = await this.findCountryConfiguration(code);

    // Country does not exist

    if (!data) {
      return unavailable;
    }

    // Check country lifecycle status

    switch (data.status) {
      case 'PLANNED':
        return {
          action: 'COMING_SOON',
          country: code,
        };

      case 'SUSPENDED':
        return {
          action: 'SERVICE_SUSPENDED',
          country: code,
        };

      case 'RESTRICTED':
        return {
          action: 'ACCESS_RESTRICTED',
          country: code,
        };

      case 'UNAVAILABLE':
      case 'DISCONTINUED':
        return unavailable;

      case 'ACTIVE':
        break;

      default:
        throw new InternalServerErrorException('Invalid country status');
    }

    // Check platform availability

    const enabled = platform === 'admin' ? data.adminEnabled : data.storefrontEnabled;

    if (!enabled) {
      return unavailable;
    }

    // Validate country configuration

    const config = updateCountryConfigurationSchema.safeParse({
      languages: data.languages,
      currencies: data.currencies,
      timezones: data.timezones,
      defaultLanguage: data.defaultLanguage,
      defaultCurrency: data.defaultCurrency,
      defaultTimezone: data.defaultTimezone,
    });

    if (
      !config.success ||
      !config.data.defaultLanguage ||
      !config.data.defaultCurrency ||
      !config.data.defaultTimezone
    ) {
      throw new InternalServerErrorException('Invalid country configuration');
    }

    const { languages, defaultLanguage, defaultCurrency, defaultTimezone } = config.data;

    // Check requested language

    const selectedLanguage = languages.find(
      (item) => item.code.toLowerCase() === language?.toLowerCase(),
    );

    if (!selectedLanguage) {
      return {
        action: 'SELECT_LANGUAGE',
        country: code,
        requestedLanguage: language ?? null,
        defaultLanguage,
        languages,
      };
    }

    // Allow access

    return {
      action: 'ALLOW',
      country: code,
      language: selectedLanguage.code,
      direction: selectedLanguage.direction,
      currency: defaultCurrency,
      timezone: defaultTimezone,
      defaultLanguage,
      languages,
    };
  }

  // Private database operations

  private async findAllFromDatabase(input: ListCountriesInput) {
    const { page, limit, search, status, sortBy, sortOrder } = input;

    const offset = (page - 1) * limit;

    const pattern = search ? `%${search.replace(/[\\%_]/g, '\\$&')}%` : undefined;

    const query = this.countries
      .with((q) => status !== undefined && q.where({ status }))
      .with(
        (q) =>
          pattern &&
          q.where((country) =>
            or(
              country.name.ilike(pattern),
              country.code.ilike(pattern),
              country.alpha3Code.ilike(pattern),
              country.numericCode.ilike(pattern),
            ),
          ),
      );

    const [data, { total }] = await Promise.all([
      query
        .orderBy([
          (country) => (sortOrder === 'asc' ? country[sortBy].asc() : country[sortBy].desc()),

          (country) => country.id.asc(),
        ])
        .limit(limit)
        .offset(offset)
        .all(),

      query.aggregate((a) => ({
        total: a.count(),
      })),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  private async findCountryConfigurationFromDatabase(code: string) {
    const country = await this.countries.where({ code }).first();

    if (!country) {
      return null;
    }

    return {
      status: country.status,
      adminEnabled: country.adminEnabled,
      storefrontEnabled: country.storefrontEnabled,
      languages: country.languages,
      currencies: country.currencies,
      timezones: country.timezones,
      defaultLanguage: country.defaultLanguage,
      defaultCurrency: country.defaultCurrency,
      defaultTimezone: country.defaultTimezone,
    };
  }

  private async updateOperationalFields(
    id: string,
    input: UpdateCountryConfigurationInput | UpdateCountryStatusInput,
    eventType: string,
  ) {
    try {
      const country = await this.database.db.transaction(async (tx) => {
        const updated = await tx.orm.public.Country.where({ id }).updateFirst(input);

        if (!updated) {
          throw new NotFoundException({
            code: 'COUNTRY_NOT_FOUND',
            message: 'Country does not exist',
          });
        }

        await tx.orm.public.OutboxEvent.create({
          topic: COUNTRY_EVENTS_TOPIC,
          eventType,
          aggregateId: updated.id,
          payload: {
            countryCodes: [updated.code],
          },
        });

        return updated;
      });

      await this.invalidateCountryCache(country.code);

      return country;
    } catch (error) {
      if (error instanceof Error && 'sqlState' in error && error.sqlState === '23514') {
        throw new ConflictException({
          code: 'COUNTRY_CONFIGURATION_INVALID',
          message: 'Country status, platform availability or regional defaults are incompatible',
        });
      }

      throw error;
    }
  }

  // Private cache operations

  private async findCountryConfiguration(code: string) {
    const normalizedCode = code.trim().toUpperCase();

    const generation = await this.cacheService.getGeneration(
      countryCacheKeys.configurationGeneration(normalizedCode),
    );

    if (!generation) {
      return this.findCountryConfigurationFromDatabase(normalizedCode);
    }

    const key = countryCacheKeys.configuration(normalizedCode, generation);

    const { env } = this.config;

    return this.cacheService.getOrSet(
      key,
      () => this.findCountryConfigurationFromDatabase(normalizedCode),
      (country) =>
        country === null ? env.CACHE_COUNTRY_NOT_FOUND_TTL_SECONDS : env.CACHE_COUNTRY_TTL_SECONDS,
    );
  }

  private async invalidateCountryCache(...codes: string[]): Promise<void> {
    if (!this.config.env.CACHE_ENABLED) {
      return;
    }

    try {
      await this.invalidateCountryCacheOrThrow(...codes);
    } catch {
      this.logger.warn('Country cache invalidation failed');
    }
  }

  async invalidateCountryCacheOrThrow(...codes: string[]): Promise<void> {
    const keys = new Set([
      countryCacheKeys.listGeneration,

      ...codes.map((code) => countryCacheKeys.configurationGeneration(code)),
    ]);

    const results = await Promise.all(
      [...keys].map((key) => this.cacheService.rotateGeneration(key)),
    );

    if (results.some((result) => !result)) {
      throw new Error('Country cache invalidation failed');
    }
  }
}
