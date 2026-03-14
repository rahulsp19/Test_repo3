import express from 'express';
import { taskController } from './controllers/taskController';
import { notificationService } from './services/notificationService';
import { WebSocketServer } from 'ws';
import http from 'http';

const app = express();
app.use(express.json());

// SECURITY: No authentication middleware on any route
app.post('/api/tasks', taskController.createTask);
app.get('/api/tasks', taskController.listTasks);
app.put('/api/tasks/:id', taskController.updateTask);
app.delete('/api/tasks/:id', taskController.deleteTask);
app.post('/api/notifications/send', notificationService.sendNotification);
app.get('/api/analytics', taskController.getAnalytics);

const server = http.createServer(app);

// MEMORY LEAK: WebSocket connections stored but never cleaned up
const activeSockets: any[] = [];

const wss = new WebSocketServer({ server });

wss.on('connection', (ws: any) => {
  // BUG: Pushes to array but never removes on disconnect
  activeSockets.push(ws);
  console.log(`Client connected. Total: ${activeSockets.length}`);

  ws.on('message', (data: any) => {
    // SECURITY: No message validation — broadcasting raw data
    activeSockets.forEach(socket => {
      socket.send(data.toString());
    });
  });

  // BUG: No ws.on('close') handler — connection leak
});

// MEMORY LEAK: Cron job stores results in memory forever
const taskMetrics: any[] = [];

// BUG: Using setInterval instead of proper cron — no cleanup
setInterval(async () => {
  const metric = {
    timestamp: new Date(),
    connections: activeSockets.length,
    memory: process.memoryUsage().heapUsed
  };
  // BUG: Array grows indefinitely
  taskMetrics.push(metric);
  console.log('Metric recorded:', metric);
}, 10000);

// SECURITY: Hardcoded credentials
const DB_CONNECTION_STRING = 'postgresql://admin:password123@localhost:5432/taskflow';
const EMAIL_PASSWORD = 'smtp_pass_2024';

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`TaskFlow running on port ${PORT}`);
});

export { app, activeSockets, taskMetrics, DB_CONNECTION_STRING, EMAIL_PASSWORD };
