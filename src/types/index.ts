// Core Web Vitals Metrics
export interface WebVitals {
  lcp: number; // Largest Contentful Paint (ms)
  fid: number; // First Input Delay (ms)
  cls: number; // Cumulative Layout Shift (score)
  fcp: number; // First Contentful Paint (ms)
  ttfb: number; // Time to First Byte (ms)
}

// Performance Metric Data Point
export interface PerformanceMetric {
  id: string;
  timestamp: number;
  url: string;
  metrics: WebVitals;
  userAgent: string;
  connectionType?: string;
  score: number; // Overall performance score (0-100)
}

// Metric Update for WebSocket
export interface MetricUpdate {
  metric: PerformanceMetric;
  trend: 'improving' | 'stable' | 'degrading';
}

// Request/Response types
export interface MetricsResponse {
  success: boolean;
  data: PerformanceMetric[];
  total: number;
}

export interface HistoricalMetricsRequest {
  hours: number;
}
