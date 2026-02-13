# BBVA SPO Generator

Sistema avanzado para la generación automática de Second Party Opinions (SPO) utilizando IA generativa.

## 🚀 Inicio Rápido

### Opción 1: Solo Frontend (Desarrollo)

```bash
npm run dev
```

Esto iniciará solo el frontend en http://localhost:3000. Funciona con datos mock si el backend no está disponible.

### Opción 2: Todo el Sistema

**macOS/Linux:**
```bash
./start.sh
# o versión rápida
./start-fast.sh
```

**Windows:**
```powershell
.\start.ps1
```

**O con npm:**
```bash
npm start
# o versión rápida
npm run start:fast
```

## 📋 Requisitos Previos

- **Node.js 18+** y npm
- **Redis** (opcional si solo usas frontend)
- **API Key de Google Gemini** (solo si usas el backend)

## 🔧 Configuración

### Solo Frontend

No necesitas configuración. Solo ejecuta:
```bash
npm run dev
```

### Con Backend

1. Crea `backend/.env`:
```env
GEMINI_API_KEY=tu_api_key_aqui
REDIS_HOST=localhost
REDIS_PORT=6379
FRONTEND_URL=http://localhost:3000
```

2. Inicia Redis:
```bash
docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine
```

3. Inicia todo:
```bash
npm start
```

## 📁 Estructura

```
bbva-spo-generator/
├── backend/          # API Backend (opcional)
├── components/       # Componentes React
├── services/         # Servicios (API client, WebSocket)
├── index.tsx         # Punto de entrada
├── App.tsx          # Componente principal
└── vite.config.ts   # Configuración Vite
```

## 🎯 Uso

### Desarrollo Frontend Solo

```bash
# Instalar dependencias
npm install

# Ejecutar
npm run dev
```

Abre http://localhost:3000 - Funciona con datos mock.

### Desarrollo Completo

```bash
# Instalar todo
npm run install:all

# Iniciar todo
npm start
```

## 📊 URLs

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:3001 (si está ejecutándose)
- **Health Check:** http://localhost:3001/health

## 🐛 Solución de Problemas

### "No se ve nada"

1. Verifica que las dependencias estén instaladas:
   ```bash
   npm install
   ```

2. Verifica la consola del navegador (F12) para errores

3. Verifica que el puerto 3000 esté libre:
   ```bash
   lsof -ti:3000 | xargs kill
   ```

### Frontend funciona pero backend no

- El frontend funciona con datos mock
- Para usar el backend, inícialo por separado:
  ```bash
  npm run start:backend
  ```

## 💡 Tips

- **Solo desarrollo frontend:** `npm run dev` es suficiente
- **Backend opcional:** El frontend funciona sin backend usando datos mock
- **Ver logs:** Abre la consola del navegador (F12)
