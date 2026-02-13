import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { initializeRedis } from './config/redis.js';
import { initializeQueue } from './config/queue.js';
import spoRoutes from './routes/spo.routes.js';
import documentRoutes from './routes/document.routes.js';
import analysisRoutes from './routes/analysis.routes.js';
import companiesRoutes from './routes/companies.routes.js';
import dealsRoutes from './routes/deals.routes.js';
import complianceRoutes from './routes/compliance.routes.js';
import { setupSocketIO } from './config/socket.js';

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Crear servidor HTTP y Socket.IO
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: FRONTEND_URL,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middleware de seguridad
app.use(helmet());
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // límite de 100 requests por ventana
  message: 'Demasiadas solicitudes desde esta IP, intenta de nuevo más tarde.'
});
app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Routes
app.use('/api/spo', spoRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/companies', companiesRoutes);
app.use('/api/deals', dealsRoutes);
app.use('/api/compliance', complianceRoutes);

// Setup Socket.IO
setupSocketIO(io);

// Inicializar servicios
async function startServer() {
  let redisAvailable = false;
  
  try {
    // Inicializar Redis
    await initializeRedis();
    console.log('✅ Redis conectado');
    redisAvailable = true;

    // Inicializar colas
    await initializeQueue();
    console.log('✅ Sistema de colas inicializado');
  } catch (error) {
    console.error('\n❌ No se pudo conectar a Redis. El servidor iniciará en modo limitado.');
    console.error('⚠️  Las funciones de cola (análisis de documentos, generación SPO, compliance) no estarán disponibles.');
    console.error('⚠️  Las APIs básicas (companies, deals, health) funcionarán normalmente.\n');
    redisAvailable = false;
  }

  // Iniciar servidor siempre (aunque Redis falle)
  httpServer.listen(PORT, () => {
    console.log(`🚀 Servidor backend ejecutándose en http://localhost:${PORT}`);
    console.log(`📡 Socket.IO habilitado para conexiones WebSocket`);
    if (!redisAvailable) {
      console.log(`⚠️  Modo degradado: Redis no disponible`);
    }
  });
}

// Manejo de errores no capturados
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

startServer();

export { io };
