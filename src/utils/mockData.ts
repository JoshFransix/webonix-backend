import { PerformanceMetric, WebVitals } from '../types/index.js';

/**
 * Generate random Web Vitals metrics
 */
function generateWebVitals(): WebVitals {
  return {
    lcp: Math.random() * 3000 + 1000, // 1000-4000ms
    fid: Math.random() * 200 + 50, // 50-250ms
    cls: Math.random() * 0.3, // 0-0.3
    fcp: Math.random() * 2000 + 800, // 800-2800ms
    ttfb: Math.random() * 1500 + 500, // 500-2000ms
  };
}

/**
 * Calculate overall performance score based on Web Vitals
 */
function calculateScore(metrics: WebVitals): number {
  let score = 100;

  // LCP scoring (40 points)
  if (metrics.lcp > 4000) score -= 40;
  else if (metrics.lcp > 2500) score -= 20;
  else if (metrics.lcp > 2000) score -= 10;

  // FID scoring (30 points)
  if (metrics.fid > 300) score -= 30;
  else if (metrics.fid > 100) score -= 15;

  // CLS scoring (30 points)
  if (metrics.cls > 0.25) score -= 30;
  else if (metrics.cls > 0.1) score -= 15;

  return Math.max(0, score);
}

/**
 * Generate a single mock performance metric
 */
export function generateMockMetric(): PerformanceMetric {
  const metrics = generateWebVitals();
  const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15',
    'Mozilla/5.0 (X11; Linux x86_64) Firefox/121.0',
  ];

  const connectionTypes = ['4g', '5g', 'wifi', '3g'];

  return {
    id: `metric_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    url: 'https://example.com',
    metrics,
    userAgent: userAgents[Math.floor(Math.random() * userAgents.length)],
    connectionType: connectionTypes[Math.floor(Math.random() * connectionTypes.length)],
    score: calculateScore(metrics),
  };
}

/**
 * Generate multiple mock metrics
 */
export function generateMockMetrics(count: number): PerformanceMetric[] {
  const metrics: PerformanceMetric[] = [];
  const now = Date.now();
  const interval = 60000; // 1 minute between each metric

  for (let i = 0; i < count; i++) {
    const timestamp = now - (count - i) * interval;
    const metric = generateMockMetric();
    metric.timestamp = timestamp;
    metrics.push(metric);
  }

  return metrics;
}

/**
 * Simulate trend by adjusting metrics slightly
 */
export function adjustMetricForTrend(
  baseMetric: PerformanceMetric,
  trend: 'improving' | 'stable' | 'degrading'
): PerformanceMetric {
  const newMetric = { ...baseMetric };
  newMetric.id = `metric_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  newMetric.timestamp = Date.now();

  const factor = trend === 'improving' ? 0.95 : trend === 'degrading' ? 1.05 : 1.0;

  newMetric.metrics = {
    lcp: baseMetric.metrics.lcp * factor,
    fid: baseMetric.metrics.fid * factor,
    cls: baseMetric.metrics.cls * (trend === 'improving' ? 0.9 : trend === 'degrading' ? 1.1 : 1.0),
    fcp: baseMetric.metrics.fcp * factor,
    ttfb: baseMetric.metrics.ttfb * factor,
  };

  newMetric.score = calculateScore(newMetric.metrics);

  return newMetric;
}
