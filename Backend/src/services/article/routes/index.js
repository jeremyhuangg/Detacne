import { Router } from 'express';
import { articlePayloadSchema } from '../validator/schema.js';
import { validate } from '../../../middlewares/validate.js';
import articleController from '../controller/article-controller.js';
import authenticateToken from '../../../middlewares/auth.js';
import { isAdmin } from '../../../middlewares/admin.js';

const router = Router();

router.get('/articles', articleController.getArticle);
router.get('/articles/:id', articleController.getArticleById);

router.post('/articles', authenticateToken, isAdmin, validate(articlePayloadSchema), articleController.createArticle);
router.put('/articles/:id', authenticateToken, isAdmin, validate(articlePayloadSchema), articleController.editArticleById);
router.delete('/articles/:id', authenticateToken, isAdmin, articleController.deleteArticleById);

export default router;