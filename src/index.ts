import express, { Application } from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import metricsRoutes from './routes/metrics.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { generateMockMetric, adjustMetricForTrend } from './utils/mockData.js';
import { PerformanceMetric, MetricUpdate } from './types/index.js';

// Load environment variables
dotenv.config();

const app: Application = express();
const httpServer = createServer(app);
const io = new SocketServer(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: Date.now(),
  });
});

// API Routes
app.use('/api/metrics', metricsRoutes);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

// WebSocket connection handling
let lastMetric: PerformanceMetric = generateMockMetric();
const connectedClients = new Set<string>();

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  connectedClients.add(socket.id);

  // Send initial metric
  socket.emit('metrics:update', {
    metric: lastMetric,
    trend: 'stable',
  } as MetricUpdate);

  // Handle pong for latency measurement
  socket.on('pong', (callback) => {
    if (typeof callback === 'function') {
      callback();
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    connectedClients.delete(socket.id);
  });
});

// Periodic metric updates via WebSocket
function broadcastMetrics(): void {
  if (connectedClients.size === 0) return;

  // Randomly choose a trend
  const trends: Array<'improving' | 'stable' | 'degrading'> = ['improving', 'stable', 'degrading', 'stable'];
  const trend = trends[Math.floor(Math.random() * trends.length)];

  // Generate new metric based on previous one
  const newMetric = adjustMetricForTrend(lastMetric, trend);
  lastMetric = newMetric;

  // Broadcast to all connected clients
  io.emit('metrics:update', {
    metric: newMetric,
    trend,
  } as MetricUpdate);

  console.log(`Broadcasted metric update to ${connectedClients.size} clients - Trend: ${trend}`);
}

// Periodic ping to measure latency
function sendPing(): void {
  if (connectedClients.size === 0) return;
  io.emit('ping');
}

// Start broadcasting metrics every 5 seconds
const metricsInterval = setInterval(broadcastMetrics, 5000);

// Send ping every 10 seconds for latency measurement
const pingInterval = setInterval(sendPing, 10000);

// Start server
httpServer.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════════╗');
  console.log('║   Webonix Performance Observatory API     ║');
  console.log('╚════════════════════════════════════════════╝');
  console.log('');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 WebSocket server ready`);
  console.log(`🌐 CORS enabled for: ${process.env.CORS_ORIGIN || 'http://localhost:5173'}`);
  console.log(`⏱️  Broadcasting metrics every 5 seconds`);
  console.log('');
  console.log(`API endpoints:`);
  console.log(`  GET  http://localhost:${PORT}/health`);
  console.log(`  GET  http://localhost:${PORT}/api/metrics`);
  console.log(`  GET  http://localhost:${PORT}/api/metrics/:id`);
  console.log(`  GET  http://localhost:${PORT}/api/metrics/historical/:hours`);
  console.log('');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  clearInterval(metricsInterval);
  clearInterval(pingInterval);
  httpServer.close(() => {
    console.log('HTTP server closed');
  });
});

process.on('SIGINT', () => {
  console.log('\nSIGINT signal received: closing HTTP server');
  clearInterval(metricsInterval);
  clearInterval(pingInterval);
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});
