import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { auditLogger } from '../middlewares/audit-log.middleware.js';
import {
  createPlatformSchema,
  updatePlatformSchema,
} from '../validators/platform.validator.js';
import {
  getPlatforms,
  createPlatform,
  updatePlatform,
  deletePlatform,
} from '../controllers/platform.controller.js';

const router = Router();
router.use(authenticate, auditLogger('Platform'));

router.get('/', getPlatforms);
router.post('/', validateBody(createPlatformSchema), createPlatform);
router.patch('/:id', validateBody(updatePlatformSchema), updatePlatform);
router.delete('/:id', deletePlatform);

export default router;