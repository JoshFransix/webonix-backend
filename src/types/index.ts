export interface WebVitals {
  lcp: number;
  inp: number;
  cls: number;
  fcp: number;
  ttfb: number;
}

export interface PerformanceMetric {
  id: string;
  timestamp: number;
  url: string;
  metrics: WebVitals;
  userAgent: string;
  connectionType?: string;
  score: number;
}

export interface MetricUpdate {
  metric: PerformanceMetric;
  trend: 'improving' | 'stable' | 'degrading';
}

export interface MetricsResponse {
  success: boolean;
  data: PerformanceMetric[];
  total: number;
}

export interface HistoricalMetricsRequest {
  hours: number;
}
