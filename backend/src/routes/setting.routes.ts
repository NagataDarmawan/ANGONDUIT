import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { auditLogger } from '../middlewares/audit-log.middleware.js';
import {
  updateProfileSchema,
  changePasswordSchema,
} from '../validators/setting.validator.js';
import {
  updateSettings,
  changePassword,
} from '../controllers/setting.controller.js';

const router = Router();
router.use(authenticate, auditLogger('User'));

router.patch('/', validateBody(updateProfileSchema), updateSettings);
router.patch('/password', validateBody(changePasswordSchema), changePassword);

export default router;