import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    title: z.string().min(2, 'Title must be at least 2 characters').max(150),
    description: z.string().min(5, 'Description must be at least 5 characters'),
    price: z.number().positive('Price must be greater than zero'),
    stock: z.number().int().nonnegative('Stock cannot be negative'),
    categoryId: z.string().uuid('Invalid category ID'),
    imageUrl: z.string().url('Invalid image URL').optional().or(z.string().optional()),
  }),
});

export const updateProductSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid product ID'),
  }),
  body: z.object({
    title: z.string().min(2).max(150).optional(),
    description: z.string().min(5).optional(),
    price: z.number().positive().optional(),
    stock: z.number().int().nonnegative().optional(),
    categoryId: z.string().uuid().optional(),
    imageUrl: z.string().optional(),
  }),
});

export const getProductsQuerySchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    search: z.string().optional(),
    category: z.string().optional(),
    minPrice: z.string().optional(),
    maxPrice: z.string().optional(),
    sort: z.enum(['newest', 'price-asc', 'price-desc', 'title-asc']).optional(),
  }),
});
