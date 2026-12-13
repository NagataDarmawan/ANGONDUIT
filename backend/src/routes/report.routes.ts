import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import {
  getSummary,
  exportExcel,
  exportCsv,
} from '../controllers/report.controller.js';

const router = Router();
router.use(authenticate);

router.get('/summary', getSummary);
router.get('/export/excel', exportExcel);
router.get('/export/csv', exportCsv);

export default router;