import {
  createCountrySchema,
  updateCountryConfigurationSchema,
  updateCountryStatusSchema,
  countryIdSchema,
  listCountriesSchema,
  updateCountrySchema,
  resolveCountryQuerySchema,
  type CreateCountryInput,
  type ListCountriesInput,
  type UpdateCountryInput,
  type UpdateCountryConfigurationInput,
  type UpdateCountryStatusInput,
  type ResolveCountryQuery,
} from '@cartiva/schemas/country';
import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';

import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { CountryService } from './country.service.js';

@Controller('countries')
export class CountryController {
  constructor(
    @Inject(CountryService)
    private readonly countryService: CountryService,
  ) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(listCountriesSchema))
    input: ListCountriesInput,
  ) {
    return this.countryService.findAll(input);
  }

  @Get('resolve')
  resolveCountry(
    @Query(new ZodValidationPipe(resolveCountryQuerySchema))
    query: ResolveCountryQuery,
  ) {
    return this.countryService.resolveCountry(query);
  }

  @Get('code/:code')
  findByCode(@Param('code') code: string) {
    return this.countryService.findByCode(code);
  }

  @Get(':id')
  findById(
    @Param('id', new ZodValidationPipe(countryIdSchema))
    id: string,
  ) {
    return this.countryService.findById(id);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(createCountrySchema))
    input: CreateCountryInput,
  ) {
    return this.countryService.create(input);
  }

  @Patch(':id/configuration')
  updateConfiguration(
    @Param('id', new ZodValidationPipe(countryIdSchema))
    id: string,

    @Body(new ZodValidationPipe(updateCountryConfigurationSchema))
    input: UpdateCountryConfigurationInput,
  ) {
    return this.countryService.updateConfiguration(id, input);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', new ZodValidationPipe(countryIdSchema))
    id: string,

    @Body(new ZodValidationPipe(updateCountryStatusSchema))
    input: UpdateCountryStatusInput,
  ) {
    return this.countryService.updateStatus(id, input);
  }

  @Patch(':id')
  update(
    @Param('id', new ZodValidationPipe(countryIdSchema))
    id: string,

    @Body(new ZodValidationPipe(updateCountrySchema))
    input: UpdateCountryInput,
  ) {
    return this.countryService.update(id, input);
  }
}
