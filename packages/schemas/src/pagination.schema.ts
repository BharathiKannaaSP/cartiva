import z from 'zod';

export const paginationSchema = z.strictObject({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).max(150).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

export const paginationResponseSchema = z.strictObject({
  page: z.int().min(1),
  limit: z.int().min(1),
  total: z.int().nonnegative(),
  totalPages: z.int().nonnegative(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
});

export function createPaginatedResponseSchema<T extends z.ZodType>(schema: T) {
  return z.strictObject({
    data: z.array(schema),
    pagination: paginationResponseSchema,
  });
}

export type PaginationResponse = z.infer<typeof paginationResponseSchema>;
