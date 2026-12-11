import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { connectDB } from './config/db';

import authRoutes from './routes/authRoutes';
import caseRoutes from './routes/caseRoutes';
import matchRoutes from './routes/matchRoutes';
import videoRoutes from './routes/videoRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import auditRoutes from './routes/auditRoutes';
import { getCaseSharePage } from './controllers/shareController';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Socket.IO setup
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Brand & System Header
app.use((req, res, next) => {
  res.setHeader('X-Powered-By', 'ReturnHome AI Platform');
  res.setHeader('X-ReturnHome-Version', '1.0.0');
  res.setHeader('X-ReturnHome-Tagline', 'From Missing to Found.');
  next();
});

// Socket.IO Connection Event
io.on('connection', (socket) => {
  console.log(`[ReturnHome Socket] Client connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[ReturnHome Socket] Client disconnected: ${socket.id}`);
  });
});

// Attach socket instance to request
app.use((req: any, res, next) => {
  req.io = io;
  next();
});

// Root API Endpoint
app.get('/api', (req, res) => {
  res.json({
    app: 'ReturnHome — Intelligent Missing Person Detection & Investigation System',
    tagline: 'From Missing to Found.',
    status: 'ONLINE',
    version: '1.0.0',
    disclaimer: 'AI-generated matches are potential leads only and must be independently verified by authorized personnel.'
  });
});

// REST Routes
app.use('/api/auth', authRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/audit', auditRoutes);

// Social Preview Meta Page for Shared Cases (WhatsApp / Twitter / Facebook crawlers)
app.get('/share/cases/:id', getCaseSharePage);

// Serve pre-rendered static frontend & SPA fallback when frontend/dist exists
const candidateDistDirs = [
  path.resolve(__dirname, '../../frontend/dist'),
  path.resolve(__dirname, '../../../frontend/dist')
];
const frontendDistDir = candidateDistDirs.find((dir) =>
  fs.existsSync(path.join(dir, 'index.html'))
);

if (frontendDistDir) {
  app.use(
    express.static(frontendDistDir, {
      index: 'index.html',
      extensions: ['html']
    })
  );

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    const spaShell = path.join(frontendDistDir, 'app.html');
    const fallbackFile = fs.existsSync(spaShell)
      ? spaShell
      : path.join(frontendDistDir, 'index.html');
    return res.sendFile(fallbackFile);
  });
}

// General 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'ReturnHome API endpoint not found.'
  });
});

const PORT = Number(process.env.PORT || 5000);

// Process Security & Error Recovery
process.on('uncaughtException', (error) => {
  console.error('[ReturnHome Node Exception Handler]', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('[ReturnHome Node Rejection Handler]', reason);
});

server.on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    const fallbackPort = PORT + 1;
    console.warn(`[ReturnHome DB] Port ${PORT} is currently in use. Retrying server launch on fallback port ${fallbackPort}...`);
    server.listen(fallbackPort);
  } else {
    console.error('[ReturnHome Server Error]', err);
  }
});

// Start Server
const startServer = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`
================================================================
  ReturnHome Core Backend Running on http://localhost:${PORT}
  Official Product: ReturnHome
  Tagline: "From Missing to Found."
  Status: Operational (REST & Socket.IO Active)
================================================================
    `);
  });
};

startServer();
