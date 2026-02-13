# 🔧 Estado del Backend

## ⚠️ Requisito: Redis

El backend **requiere Redis** para funcionar correctamente (sistema de colas).

### Opción 1: Redis Local

```bash
# Instalar Redis (macOS)
brew install redis

# Iniciar Redis
brew services start redis
# o
redis-server
```

### Opción 2: Redis con Docker

```bash
# Iniciar contenedor Redis
docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine

# Verificar que está ejecutándose
docker ps | grep redis-bbva
```

### Opción 3: Usar el script de inicio

```bash
cd backend
./start-backend.sh
```

Este script verificará Redis automáticamente e intentará iniciarlo si es posible.

## 🚀 Iniciar Backend

### Método 1: Script automático
```bash
cd backend
./start-backend.sh
```

### Método 2: Manual
```bash
cd backend

# 1. Verificar/instalar Redis (ver arriba)

# 2. Configurar .env
cp .env.example .env
# Editar .env y agregar GEMINI_API_KEY

# 3. Instalar dependencias (si es necesario)
npm install

# 4. Iniciar
npm run dev
```

## ✅ Verificar que Funciona

```bash
# Health check
curl http://localhost:3001/health

# Debería responder:
# {"status":"ok","timestamp":"...","uptime":...}
```

## 📊 URLs del Backend

- **API Base:** http://localhost:3001
- **Health Check:** http://localhost:3001/health
- **SPO API:** http://localhost:3001/api/spo
- **Compliance API:** http://localhost:3001/api/compliance
- **Companies API:** http://localhost:3001/api/companies
- **Deals API:** http://localhost:3001/api/deals

## 🐛 Problemas Comunes

### "Redis connection failed"
- Verifica que Redis esté ejecutándose: `redis-cli ping` (debe responder PONG)
- O verifica Docker: `docker ps | grep redis`

### "GEMINI_API_KEY no configurada"
- Crea `backend/.env` con tu API key
- Obtén tu key en: https://aistudio.google.com/app/apikey

### Puerto 3001 ocupado
```bash
# Encontrar proceso
lsof -ti:3001

# Matar proceso
lsof -ti:3001 | xargs kill
```

## 📝 Logs

Los logs del backend aparecen en la terminal donde lo ejecutaste.

Para ver logs en tiempo real:
```bash
# Si usas el script
tail -f backend.log

# O simplemente mira la terminal donde ejecutaste npm run dev
```
