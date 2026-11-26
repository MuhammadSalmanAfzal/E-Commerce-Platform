import { Response, NextFunction } from 'express';
import prisma from '../config/prisma';
import { sendSuccess } from '../utils/apiResponse';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const getDashboardStats = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const [
      totalOrders,
      totalCustomers,
      totalProducts,
      ordersWithTotal,
      lowStockProducts,
      recentOrders,
      pendingCount,
      paidCount,
      shippedCount,
      deliveredCount,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.product.count(),
      prisma.order.aggregate({
        _sum: { total: true },
      }),
      prisma.product.findMany({
        where: { stock: { lte: 5 } },
        take: 10,
        select: { id: true, title: true, stock: true, price: true, imageUrl: true },
        orderBy: { stock: 'asc' },
      }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
          _count: { select: { items: true } },
        },
      }),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.order.count({ where: { status: 'PAID' } }),
      prisma.order.count({ where: { status: 'SHIPPED' } }),
      prisma.order.count({ where: { status: 'DELIVERED' } }),
    ]);

    const totalRevenue = ordersWithTotal._sum.total || 0;

    return sendSuccess(res, 'Admin dashboard stats retrieved successfully', {
      stats: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        totalOrders,
        totalCustomers,
        totalProducts,
        ordersByStatus: {
          pending: pendingCount,
          paid: paidCount,
          shipped: shippedCount,
          delivered: deliveredCount,
        },
        lowStockProducts,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};
