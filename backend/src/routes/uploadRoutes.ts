import { Router, Request, Response } from 'express';
import { upload } from '../middleware/uploadMiddleware';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';
import { sendSuccess, sendError } from '../utils/apiResponse';

const router = Router();

router.post(
  '/',
  authenticate,
  requireAdmin,
  upload.single('image'),
  (req: Request, res: Response) => {
    if (!req.file) {
      return sendError(res, 'No image file uploaded', 400);
    }

    const host = req.get('host');
    const protocol = req.protocol;
    const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

    return sendSuccess(res, 'Image uploaded successfully', {
      filename: req.file.filename,
      imageUrl: fileUrl,
    });
  }
);

export default router;
