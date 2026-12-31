import { Router } from 'express';
import users from '../services/users/routes/index.js';
import authentications from '../services/authentication/routes/index.js';
import otps from '../services/otp/routes/index.js';
import detection from '../services/detection/routes/index.js';
import progress from '../services/progress/routes/index.js';
import article from '../services/article/routes/index.js';

const router = Router();

router.use('/', users);
router.use('/', authentications);
router.use('/', otps);
router.use('/', detection);
router.use('/', progress);
router.use('/', article);

export default router;