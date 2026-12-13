import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { auditLogger } from '../middlewares/audit-log.middleware.js';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../validators/category.validator.js';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller.js';

const router = Router();
router.use(authenticate, auditLogger('AssetCategory'));

router.get('/', getCategories);
router.post('/', validateBody(createCategorySchema), createCategory);
router.patch('/:id', validateBody(updateCategorySchema), updateCategory);
router.delete('/:id', deleteCategory);

export default router;