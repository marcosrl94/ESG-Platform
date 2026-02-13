# Backend - BBVA SPO Generator

Backend API escalable para el generador de Second Party Opinions (SPO) de BBVA.

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+ 
- Redis (para sistema de colas)
- API Key de Google Gemini

### Instalación

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales
```

### Variables de Entorno

Crea un archivo `.env` con:

```env
PORT=3001
NODE_ENV=development
GEMINI_API_KEY=tu_api_key_aqui
REDIS_HOST=localhost
REDIS_PORT=6379
FRONTEND_URL=http://localhost:3000
```

### Ejecutar

```bash
# Desarrollo (con hot reload)
npm run dev

# Producción
npm run build
npm start
```

## 📁 Estructura del Proyecto

```
backend/
├── src/
│   ├── config/          # Configuración (Redis, Queue, Socket.IO)
│   ├── routes/          # Rutas de la API
│   ├── services/        # Servicios de negocio (IA, etc.)
│   ├── workers/         # Workers para procesamiento asíncrono
│   └── index.ts         # Punto de entrada
├── package.json
└── tsconfig.json
```

## 🔌 APIs Disponibles

### SPO (Second Party Opinion)

- `POST /api/spo/generate` - Inicia generación de SPO
- `GET /api/spo/:id` - Obtiene estado y resultado de un SPO
- `GET /api/spo` - Lista todos los SPOs
- `DELETE /api/spo/:id` - Elimina un SPO

### Documentos

- `POST /api/documents/analyze` - Inicia análisis de documento
- `GET /api/documents/:id` - Obtiene resultado del análisis
- `GET /api/documents` - Lista todos los documentos

### Análisis

- `POST /api/analysis/materiality` - Calcula materialidad

### Health Check

- `GET /health` - Estado del servidor

## 🔄 Sistema de Colas

El backend utiliza **BullMQ** con Redis para procesamiento asíncrono:

- **Cola de Documentos**: Análisis de documentos con IA
- **Cola de SPO**: Generación de Second Party Opinions

Los trabajos se procesan en background y puedes seguir el progreso vía:
- WebSocket (tiempo real)
- Polling del endpoint GET

## 📡 WebSockets

Socket.IO está configurado para updates en tiempo real:

```javascript
// Conectar
const socket = io('http://localhost:3001');

// Suscribirse a un job
socket.emit('subscribe:job', jobId);

// Escuchar eventos
socket.on('document:completed', (data) => {
  console.log('Documento analizado:', data);
});

socket.on('spo:completed', (data) => {
  console.log('SPO generado:', data);
});
```

## 🛠️ Desarrollo

### Scripts

- `npm run dev` - Desarrollo con hot reload (tsx watch)
- `npm run build` - Compilar TypeScript
- `npm run start` - Ejecutar versión compilada
- `npm run type-check` - Verificar tipos sin compilar

### Requisitos de Redis

Asegúrate de tener Redis ejecutándose:

```bash
# Con Docker
docker run -d -p 6379:6379 redis:7-alpine

# O instalación local
redis-server
```

## 📊 Monitoreo

- Los workers registran eventos en consola
- Los jobs mantienen estado de progreso (0-100%)
- Los errores se registran con detalles completos

## 🔒 Seguridad

- Helmet para headers de seguridad
- CORS configurado
- Rate limiting (100 requests/15min por IP)
- Validación de entrada en rutas

## 🚀 Próximos Pasos

- [ ] Integrar base de datos (PostgreSQL con Prisma)
- [ ] Autenticación JWT
- [ ] Logging estructurado (Winston)
- [ ] Métricas (Prometheus)
- [ ] Tests unitarios e integración
- [ ] Dockerización
