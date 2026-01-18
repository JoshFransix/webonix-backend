import { Router } from 'express';
import {
  getMetrics,
  getHistoricalMetrics,
  getMetricById,
} from '../controllers/metricsController.js';

const router = Router();

/**
 * @route   GET /api/metrics
 * @desc    Get recent metrics
 * @access  Public
 */
router.get('/', getMetrics);

/**
 * @route   GET /api/metrics/historical/:hours
 * @desc    Get historical metrics for specified hours
 * @access  Public
 */
router.get('/historical/:hours', getHistoricalMetrics);

/**
 * @route   GET /api/metrics/:id
 * @desc    Get single metric by ID
 * @access  Public
 */
router.get('/:id', getMetricById);

export default router;
