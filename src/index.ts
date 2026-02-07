import express, { Application } from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import metricsRoutes from './routes/metrics.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { setBroadcastCallback, getStoredMetrics } from './controllers/metricsController.js';
import { PerformanceMetric, MetricUpdate } from './types/index.js';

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

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: Date.now(),
  });
});

app.use('/api/metrics', metricsRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

const connectedClients = new Set<string>();

function broadcastMetric(metric: PerformanceMetric): void {
  if (connectedClients.size === 0) return;

  io.emit('metrics:update', {
    metric,
    trend: 'stable',
  } as MetricUpdate);

  console.log(`Broadcasting metric to ${connectedClients.size} client(s)`);
}

setBroadcastCallback(broadcastMetric);

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  connectedClients.add(socket.id);

  const storedMetrics = getStoredMetrics();
  if (storedMetrics.length > 0) {
    const lastMetric = storedMetrics[storedMetrics.length - 1];
    socket.emit('metrics:update', {
      metric: lastMetric,
      trend: 'stable',
    } as MetricUpdate);
  }

  socket.on('pong', (callback) => {
    if (typeof callback === 'function') {
      callback();
    }
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    connectedClients.delete(socket.id);
  });
});

function sendPing(): void {
  if (connectedClients.size === 0) return;
  io.emit('ping');
}

const pingInterval = setInterval(sendPing, 10000);

httpServer.listen(PORT, () => {
  console.log(`\nWebonix API Server`);
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket ready`);
  console.log(`CORS: ${process.env.CORS_ORIGIN || 'http://localhost:5173'}`);
  console.log(`\nEndpoints:`);
  console.log(`  GET  /health`);
  console.log(`  POST /api/metrics`);
  console.log(`  GET  /api/metrics`);
  console.log(`  GET  /api/metrics/historical/:hours\n`);
});

process.on('SIGTERM', () => {
  console.log('Shutting down server...');
  clearInterval(pingInterval);
  httpServer.close(() => {
    console.log('Server closed');
  });
});

process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  clearInterval(pingInterval);
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
