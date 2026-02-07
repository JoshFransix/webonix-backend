import { Request, Response } from 'express';
import { generateMockMetrics } from '../utils/mockData.js';
import { PerformanceMetric } from '../types/index.js';

const receivedMetrics: PerformanceMetric[] = [];
const MAX_STORED_METRICS = 1000;

let broadcastCallback: ((metric: PerformanceMetric) => void) | null = null;

export const setBroadcastCallback = (callback: (metric: PerformanceMetric) => void): void => {
  broadcastCallback = callback;
};

export const getStoredMetrics = (): PerformanceMetric[] => {
  return receivedMetrics;
};

export const postMetric = async (req: Request, res: Response): Promise<void> => {
  try {
    const metric: PerformanceMetric = req.body;

    if (!metric.metrics || !metric.timestamp) {
      res.status(400).json({
        success: false,
        error: 'Invalid metric data',
      });
      return;
    }

    receivedMetrics.push(metric);

    if (receivedMetrics.length > MAX_STORED_METRICS) {
      receivedMetrics.shift();
    }

    if (broadcastCallback) {
      broadcastCallback(metric);
    }

    res.json({
      success: true,
      message: 'Metric received',
      data: metric,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to save metric',
    });
  }
};

export const getMetrics = async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    
    let metrics: PerformanceMetric[];
    if (receivedMetrics.length > 0) {
      metrics = receivedMetrics.slice(-limit);
    } else {
      metrics = generateMockMetrics(limit);
    }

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

export const getHistoricalMetrics = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const hours = parseInt(req.params.hours) || 1;
    const cutoffTime = Date.now() - hours * 60 * 60 * 1000;

    let metrics: PerformanceMetric[];
    if (receivedMetrics.length > 0) {
      metrics = receivedMetrics.filter((m) => m.timestamp >= cutoffTime);
      
      if (metrics.length < 10) {
        const pointsPerHour = 10;
        const totalPoints = hours * pointsPerHour;
        metrics = generateMockMetrics(totalPoints);
      }
    } else {
      const pointsPerHour = 10;
      const totalPoints = hours * pointsPerHour;
      metrics = generateMockMetrics(totalPoints);
    }

    const aggregates = {
      avgLCP: metrics.reduce((sum, m) => sum + m.metrics.lcp, 0) / metrics.length,
      avgINP: metrics.reduce((sum, m) => sum + m.metrics.inp, 0) / metrics.length,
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


