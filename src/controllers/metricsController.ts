import { Request, Response } from 'express';
import { generateMockMetrics } from '../utils/mockData.js';

/**
 * Get recent metrics
 */
export const getMetrics = async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const metrics = generateMockMetrics(limit);

    res.json({
      success: true,
      data: metrics,
      total: metrics.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch metrics',
    });
  }
};

/**
 * Get historical metrics for specified hours
 */
export const getHistoricalMetrics = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const hours = parseInt(req.params.hours) || 1;
    const pointsPerHour = 10;
    const totalPoints = hours * pointsPerHour;

    const metrics = generateMockMetrics(totalPoints);

    // Calculate aggregates
    const aggregates = {
      avgLCP: metrics.reduce((sum, m) => sum + m.metrics.lcp, 0) / metrics.length,
      avgFID: metrics.reduce((sum, m) => sum + m.metrics.fid, 0) / metrics.length,
      avgCLS: metrics.reduce((sum, m) => sum + m.metrics.cls, 0) / metrics.length,
      avgScore: metrics.reduce((sum, m) => sum + m.score, 0) / metrics.length,
    };

    res.json({
      success: true,
      data: metrics,
      timeRange: {
        start: metrics[0]?.timestamp || Date.now() - hours * 60 * 60 * 1000,
        end: Date.now(),
      },
      aggregates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch historical metrics',
    });
  }
};

/**
 * Get single metric by ID
 */
export const getMetricById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const metrics = generateMockMetrics(1);
    const metric = metrics[0];
    metric.id = id;

    res.json({
      success: true,
      data: metric,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch metric',
    });
  }
};
