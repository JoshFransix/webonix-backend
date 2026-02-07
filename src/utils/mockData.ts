import { PerformanceMetric, WebVitals } from '../types/index.js';

function generateWebVitals(): WebVitals {
  return {
    lcp: Math.random() * 3000 + 1000,
    inp: Math.random() * 400 + 50,
    cls: Math.random() * 0.3,
    fcp: Math.random() * 2000 + 800,
    ttfb: Math.random() * 1500 + 500,
  };
}

function calculateScore(metrics: WebVitals): number {
  let score = 100;

  if (metrics.lcp > 4000) score -= 40;
  else if (metrics.lcp > 2500) score -= 20;
  else if (metrics.lcp > 2000) score -= 10;

  if (metrics.inp > 500) score -= 30;
  else if (metrics.inp > 200) score -= 15;

  if (metrics.cls > 0.25) score -= 30;
  else if (metrics.cls > 0.1) score -= 15;

  return Math.max(0, score);
}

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

export function generateMockMetrics(count: number): PerformanceMetric[] {
  const metrics: PerformanceMetric[] = [];
  const now = Date.now();
  const interval = 60000;

  for (let i = 0; i < count; i++) {
    const timestamp = now - (count - i) * interval;
    const metric = generateMockMetric();
    metric.timestamp = timestamp;
    metrics.push(metric);
  }

  return metrics;
}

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
    inp: baseMetric.metrics.inp * factor,
    cls: baseMetric.metrics.cls * (trend === 'improving' ? 0.9 : trend === 'degrading' ? 1.1 : 1.0),
    fcp: baseMetric.metrics.fcp * factor,
    ttfb: baseMetric.metrics.ttfb * factor,
  };

  newMetric.score = calculateScore(newMetric.metrics);

  return newMetric;
}
