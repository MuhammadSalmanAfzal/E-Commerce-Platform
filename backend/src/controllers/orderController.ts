import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { sendSuccess, sendError } from '../utils/apiResponse';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const createOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const { shippingAddress, paymentMethod = 'stripe_mock', items } = req.body;

    let orderItemsToProcess: { productId: string; quantity: number }[] = [];

    if (items && Array.isArray(items) && items.length > 0) {
      orderItemsToProcess = items;
    } else {
      const userCart = await prisma.cart.findUnique({
        where: { userId },
        include: { items: true },
      });

      if (!userCart || userCart.items.length === 0) {
        return sendError(res, 'Your cart is empty', 400);
      }

      orderItemsToProcess = userCart.items.map((ci) => ({
        productId: ci.productId,
        quantity: ci.quantity,
      }));
    }

    // Process order in a transaction to check and decrement stock
    const result = await prisma.$transaction(async (tx) => {
      let calculatedTotal = 0;
      const orderItemsData: { productId: string; quantity: number; price: number }[] = [];

      for (const item of orderItemsToProcess) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          throw new Error(`Product ${item.productId} not found`);
        }

        if (product.stock < item.quantity) {
          throw new Error(
            `Insufficient stock for '${product.title}'. Only ${product.stock} available.`
          );
        }

        // Decrement stock
        await tx.product.update({
          where: { id: product.id },
          data: { stock: product.stock - item.quantity },
        });

        const lineTotal = product.price * item.quantity;
        calculatedTotal += lineTotal;

        orderItemsData.push({
          productId: product.id,
          quantity: item.quantity,
          price: product.price,
        });
      }

      // Create order
      const newOrder = await tx.order.create({
        data: {
          userId,
          total: parseFloat(calculatedTotal.toFixed(2)),
          status: 'PAID', // In mock payment mode, immediately marked as PAID
          paymentMethod,
          shippingAddress,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, title: true, imageUrl: true, price: true },
              },
            },
          },
        },
      });

      // Clear user's cart if order was placed
      const cart = await tx.cart.findUnique({ where: { userId } });
      if (cart) {
        await tx.cartItem.deleteMany({
          where: { cartId: cart.id },
        });
      }

      return newOrder;
    });

    return sendSuccess(res, 'Order placed successfully', { order: result }, undefined, 201);
  } catch (error: any) {
    if (error.message && error.message.includes('Insufficient stock')) {
      return sendError(res, error.message, 400);
    }
    next(error);
  }
};

export const getUserOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, title: true, imageUrl: true, price: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return sendSuccess(res, 'User orders retrieved successfully', { orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const role = req.user!.role;
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    if (role !== 'ADMIN' && order.userId !== userId) {
      return sendError(res, 'Forbidden: You cannot view this order', 403);
    }

    return sendSuccess(res, 'Order retrieved successfully', { order });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit as string) || 15));
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const where: any = {};
    if (status && typeof status === 'string') {
      where.status = status;
    }

    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          items: {
            include: {
              product: {
                select: { id: true, title: true, price: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return sendSuccess(
      res,
      'All orders retrieved',
      { orders },
      { page, limit, total, totalPages }
    );
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const existingOrder = await prisma.order.findUnique({
      where: { id },
    });

    if (!existingOrder) {
      return sendError(res, 'Order not found', 404);
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
      },
    });

    return sendSuccess(res, 'Order status updated successfully', { order: updated });
  } catch (error) {
    next(error);
  }
};
