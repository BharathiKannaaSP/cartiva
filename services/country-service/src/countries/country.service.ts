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
  NotFoundException,
} from '@nestjs/common';

import { or } from '@prisma/orm-postgres/orm-client';

import { DatabaseService } from '../database/database.service.js';

@Injectable()
export class CountryService {
  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,
  ) {}

  private get countries() {
    return this.database.db.orm.public.Country;
  }

  async create(input: CreateCountryInput) {
    try {
      return await this.countries.create(input);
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

  async findAll(input: ListCountriesInput) {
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

  async findByCode(code: string) {
    const country = await this.countries.where({ code: code.trim().toUpperCase() }).first();

    if (!country) {
      throw new NotFoundException({
        code: 'COUNTRY_NOT_FOUND',
        message: 'Country does not exist',
      });
    }

    return country;
  }

  async update(id: string, input: UpdateCountryInput) {
    const country = await this.countries.where({ id }).updateFirst(input);

    if (!country) {
      throw new NotFoundException({
        code: 'COUNTRY_NOT_FOUND',
        message: 'Country does not exist',
      });
    }

    return country;
  }

  async updateConfiguration(id: string, input: UpdateCountryConfigurationInput) {
    return this.updateOperationalFields(id, input);
  }

  async updateStatus(id: string, input: UpdateCountryStatusInput) {
    return this.updateOperationalFields(id, input);
  }

  private async updateOperationalFields(
    id: string,
    input: UpdateCountryConfigurationInput | UpdateCountryStatusInput,
  ) {
    try {
      const country = await this.countries.where({ id }).updateFirst(input);
      if (!country)
        throw new NotFoundException({
          code: 'COUNTRY_NOT_FOUND',
          message: 'Country does not exist',
        });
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

    const data = await this.findByCode(code).catch((error: unknown) => {
      if (error instanceof NotFoundException) {
        return null;
      }
      throw error;
    });

    // Country does not exist
    if (!data) {
      return unavailable;
    }

    // Check country lifecycle status
    switch (data.status) {
      case 'PLANNED':
        return {
          action: 'COMING_SOON' as const,
          country: code,
        };

      case 'SUSPENDED':
        return {
          action: 'SERVICE_SUSPENDED' as const,
          country: code,
        };

      case 'RESTRICTED':
        return {
          action: 'ACCESS_RESTRICTED' as const,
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

    //  Validate country configuration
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
        action: 'SELECT_LANGUAGE' as const,
        country: code,
        requestedLanguage: language ?? null,
        defaultLanguage,
        languages,
      };
    }

    // Allow access
    return {
      action: 'ALLOW' as const,
      country: code,
      language: selectedLanguage.code,
      direction: selectedLanguage.direction,
      currency: defaultCurrency,
      timezone: defaultTimezone,
      defaultLanguage,
      languages,
    };
  }
}
