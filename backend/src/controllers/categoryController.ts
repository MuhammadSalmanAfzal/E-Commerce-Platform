import { Request, Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { sendSuccess, sendError } from '../utils/apiResponse';

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return sendSuccess(res, 'Categories retrieved successfully', { categories });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, description } = req.body;
    if (!name || name.trim().length === 0) {
      return sendError(res, 'Category name is required', 400);
    }

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const existing = await prisma.category.findFirst({
      where: {
        OR: [{ name: { equals: name.trim(), mode: 'insensitive' } }, { slug }],
      },
    });

    if (existing) {
      return sendError(res, 'Category with this name or slug already exists', 409);
    }

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        slug,
        description: description?.trim() || null,
      },
    });

    return sendSuccess(res, 'Category created successfully', { category }, undefined, 201);
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const existing = await prisma.category.findUnique({
      where: { id },
    });

    if (!existing) {
      return sendError(res, 'Category not found', 404);
    }

    await prisma.category.delete({
      where: { id },
    });

    return sendSuccess(res, 'Category deleted successfully');
  } catch (error) {
    next(error);
  }
};
