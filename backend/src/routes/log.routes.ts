import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { getLogs } from '../controllers/log.controller.js';

const router = Router();
router.use(authenticate);

router.get('/', getLogs);

export default router;