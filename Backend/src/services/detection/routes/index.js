import { Router } from 'express';
import detectionController from '../controller/detection-controller.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import { scanPayloadSchema, savePayloadSchema } from '../validator/schema.js';

const router = Router();

router.post('/detections', authenticateToken, validate(scanPayloadSchema), detectionController.detect);
router.post('/progress', authenticateToken, validate(savePayloadSchema), detectionController.save);

export default router;