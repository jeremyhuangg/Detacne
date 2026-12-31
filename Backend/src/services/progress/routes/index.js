import { Router } from 'express';
import progressController from '../controller/progress-controller.js';
import authenticateToken from '../../../middlewares/auth.js';

const router = Router();

router.get('/progress', authenticateToken, progressController.getProgress);
router.get('/progress/:id', authenticateToken, progressController.getProgressById);

export default router;