# 🚀 Guía de Configuración del Backend

## Requisitos Previos

1. **Node.js 18+** instalado
2. **Redis** ejecutándose (requerido para el sistema de colas)

### Instalar Redis

**Opción 1: Con Docker (Recomendado)**
```bash
docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine
```

**Opción 2: Instalación Local**
```bash
# macOS
brew install redis
brew services start redis

# Linux (Ubuntu/Debian)
sudo apt-get install redis-server
sudo systemctl start redis

# Windows
# Descargar desde: https://redis.io/download
```

## Configuración del Backend

### 1. Instalar Dependencias

```bash
cd backend
npm install
```

### 2. Configurar Variables de Entorno

Crea un archivo `.env` en la carpeta `backend/`:

```env
PORT=3001
NODE_ENV=development
GEMINI_API_KEY=tu_api_key_de_gemini_aqui
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
FRONTEND_URL=http://localhost:3000
JWT_SECRET=tu_secret_jwt_aqui
```

**Obtén tu API key de Gemini en:** https://aistudio.google.com/app/apikey

### 3. Ejecutar el Backend

```bash
# Desarrollo (con hot reload)
npm run dev

# Producción
npm run build
npm start
```

Deberías ver:
```
🔌 Conectando a Redis...
✅ Redis listo
🔄 Inicializando sistema de colas...
✅ Sistema de colas inicializado
🚀 Servidor backend ejecutándose en http://localhost:3001
📡 Socket.IO habilitado para conexiones WebSocket
```

## Verificar que Funciona

### Health Check
```bash
curl http://localhost:3001/health
```

Deberías recibir:
```json
{
  "status": "ok",
  "timestamp": "2024-...",
  "uptime": 123.45
}
```

## Estructura del Backend

```
backend/
├── src/
│   ├── config/          # Redis, Colas, Socket.IO
│   ├── routes/          # APIs RESTful
│   ├── services/        # Servicios de IA
│   ├── workers/         # Procesadores de jobs
│   └── index.ts         # Punto de entrada
├── package.json
└── tsconfig.json
```

## APIs Disponibles

### SPO
- `POST /api/spo/generate` - Generar SPO
- `GET /api/spo/:id` - Obtener SPO
- `GET /api/spo` - Listar SPOs
- `DELETE /api/spo/:id` - Eliminar SPO

### Documentos
- `POST /api/documents/analyze` - Analizar documento
- `GET /api/documents/:id` - Obtener análisis
- `GET /api/documents` - Listar documentos

### Análisis
- `POST /api/analysis/materiality` - Calcular materialidad

## WebSockets

El backend expone WebSockets en el mismo puerto para updates en tiempo real.

**Ejemplo de conexión desde el frontend:**
```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3001');

socket.on('connect', () => {
  console.log('Conectado al backend');
});

// Suscribirse a un job
socket.emit('subscribe:job', 'job-id-123');

// Escuchar eventos
socket.on('document:completed', (data) => {
  console.log('Documento analizado:', data);
});

socket.on('spo:completed', (data) => {
  console.log('SPO generado:', data);
});
```

## Solución de Problemas

### Error: "Redis no está inicializado"
- Verifica que Redis esté ejecutándose: `redis-cli ping` (debe responder `PONG`)
- Verifica las variables de entorno `REDIS_HOST` y `REDIS_PORT`

### Error: "GEMINI_API_KEY no está configurada"
- Verifica que el archivo `.env` existe en `backend/`
- Verifica que `GEMINI_API_KEY` esté correctamente configurada

### Error: Puerto 3001 ya en uso
- Cambia el `PORT` en `.env` o
- Mata el proceso que usa el puerto: `lsof -ti:3001 | xargs kill`

### Los jobs no se procesan
- Verifica que Redis esté funcionando
- Revisa los logs del backend para errores
- Verifica que los workers estén escuchando (deberías ver logs cuando se agregan jobs)

## Próximos Pasos

Una vez que el backend esté funcionando:

1. **Actualizar el frontend** para consumir las APIs del backend
2. **Integrar base de datos** (PostgreSQL con Prisma)
3. **Agregar autenticación** (JWT)
4. **Implementar tests**
