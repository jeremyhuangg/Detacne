import { Router } from 'express';
import progressController from '../controller/progress-controller.js';
import authenticateToken from '../../../middlewares/auth.js';

const router = Router();

router.get('/progress', authenticateToken, progressController.getProgress);
router.get('/progress/:id', authenticateToken, progressController.getProgressById);
router.delete('/progress/:id', authenticateToken, progressController.deleteProgressById);

export default router;