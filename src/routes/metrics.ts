import { Router } from 'express';
import {
  getMetrics,
  getHistoricalMetrics,
  postMetric,
} from '../controllers/metricsController.js';

const router = Router();

router.post('/', postMetric);
router.get('/', getMetrics);
router.get('/historical/:hours', getHistoricalMetrics);

export default router;
