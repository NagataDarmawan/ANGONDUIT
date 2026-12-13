import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { auditLogger } from '../middlewares/audit-log.middleware.js';
import {
  createIpoSchema,
  updateIpoSchema,
  convertIpoSchema,
} from '../validators/ipo.validator.js';
import {
  getIpos,
  createIpo,
  updateIpo,
  convertIpo,
  deleteIpo,
} from '../controllers/ipo.controller.js';

const router = Router();
router.use(authenticate, auditLogger('IpoTracker'));

router.get('/', getIpos);
router.post('/', validateBody(createIpoSchema), createIpo);
router.patch('/:id', validateBody(updateIpoSchema), updateIpo);
router.post('/:id/convert', validateBody(convertIpoSchema), convertIpo);
router.delete('/:id', deleteIpo);

export default router;