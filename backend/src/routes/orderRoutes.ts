import { Router } from 'express';
import {
  createOrder,
  getUserOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';
import { validate } from '../middleware/validate';
import { createOrderSchema, updateOrderStatusSchema } from '../schemas/orderSchemas';

const router = Router();

router.use(authenticate);

// Customer & Admin access
router.post('/', validate(createOrderSchema), createOrder);
router.get('/', getUserOrders);
router.get('/:id', getOrderById);

// Admin-only order management
router.get('/admin/all', requireAdmin, getAllOrders);
router.patch('/:id/status', requireAdmin, validate(updateOrderStatusSchema), updateOrderStatus);

export default router;
