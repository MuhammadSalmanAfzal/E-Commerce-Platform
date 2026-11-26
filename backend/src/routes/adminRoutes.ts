import { Router } from 'express';
import { getDashboardStats } from '../controllers/adminController';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', getDashboardStats);

export default router;
