import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController';
import { validate } from '../middleware/validate';
import {
  createProductSchema,
  updateProductSchema,
  getProductsQuerySchema,
} from '../schemas/productSchemas';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

router.get('/', validate(getProductsQuerySchema), getProducts);
router.get('/:id', getProductById);

// Admin-only endpoints
router.post('/', authenticate, requireAdmin, validate(createProductSchema), createProduct);
router.put('/:id', authenticate, requireAdmin, validate(updateProductSchema), updateProduct);
router.delete('/:id', authenticate, requireAdmin, deleteProduct);

export default router;
