import { Router } from 'express';
import detectionController from '../controller/detection-controller.js';
import { validate } from '../../../middlewares/validate.js';
import authenticateToken from '../../../middlewares/auth.js';
import upload from '../../../middlewares/upload.js';
import { savePayloadSchema } from '../validator/schema.js';

const router = Router();

router.post('/detections', authenticateToken, upload.single('photo'), detectionController.detect);
router.post('/progress', authenticateToken, validate(savePayloadSchema), detectionController.save);

export default router;