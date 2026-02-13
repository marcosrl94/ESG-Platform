#!/bin/bash

# Script para iniciar BBVA SPO Generator
# Inicia Redis, Backend y Frontend automáticamente

# No usar set -e para manejar errores manualmente

# Colores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Iniciando BBVA SPO Generator...${NC}\n"

# Función para verificar si un comando existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Verificar Node.js
if ! command_exists node; then
    echo -e "${RED}❌ Node.js no está instalado. Por favor instálalo desde https://nodejs.org${NC}"
    exit 1
fi

NODE_VERSION=$(node -v)
echo -e "${GREEN}✅ Node.js encontrado: ${NODE_VERSION}${NC}"

# Verificar npm
if ! command_exists npm; then
    echo -e "${RED}❌ npm no está instalado${NC}"
    exit 1
fi

# Verificar Docker (para Redis)
if ! command_exists docker; then
    echo -e "${YELLOW}⚠️  Docker no encontrado. Intentando usar Redis local...${NC}"
    USE_DOCKER=false
else
    USE_DOCKER=true
    echo -e "${GREEN}✅ Docker encontrado${NC}"
fi

# Verificar Redis local (rápido)
if command_exists redis-cli; then
    if timeout 1 redis-cli ping >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Redis local está ejecutándose${NC}"
        USE_DOCKER=false
    fi
fi

# Iniciar Redis con Docker si es necesario
if [ "$USE_DOCKER" = true ]; then
    echo -e "\n${BLUE}🐳 Verificando contenedor Redis...${NC}"
    
    if docker ps -a --format '{{.Names}}' | grep -q "^redis-bbva$"; then
        if docker ps --format '{{.Names}}' | grep -q "^redis-bbva$"; then
            echo -e "${GREEN}✅ Contenedor Redis ya está ejecutándose${NC}"
        else
            echo -e "${YELLOW}🔄 Iniciando contenedor Redis...${NC}"
            docker start redis-bbva >/dev/null 2>&1 || docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine
            sleep 2
            echo -e "${GREEN}✅ Redis iniciado${NC}"
        fi
    else
        echo -e "${YELLOW}🔄 Creando e iniciando contenedor Redis...${NC}"
        docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine
        sleep 2
        echo -e "${GREEN}✅ Redis iniciado${NC}"
    fi
fi

# Verificación rápida de Redis (sin esperar mucho)
if ! timeout 1 redis-cli ping >/dev/null 2>&1 && ! timeout 1 docker exec redis-bbva redis-cli ping >/dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Redis no responde inmediatamente, pero continuando...${NC}"
fi

# Verificar archivo .env del backend
if [ ! -f "backend/.env" ]; then
    echo -e "\n${YELLOW}⚠️  Archivo backend/.env no encontrado${NC}"
    echo -e "${BLUE}📝 Creando archivo .env desde .env.example...${NC}"
    
    if [ -f "backend/.env.example" ]; then
        cp backend/.env.example backend/.env
        echo -e "${YELLOW}⚠️  IMPORTANTE: Edita backend/.env y agrega tu GEMINI_API_KEY${NC}"
    else
        echo -e "${RED}❌ No se encontró backend/.env.example${NC}"
    fi
fi

# Verificar dependencias del backend (solo si faltan)
if [ ! -d "backend/node_modules" ]; then
    echo -e "\n${BLUE}📦 Instalando dependencias del backend...${NC}"
    cd backend && npm install --silent && cd ..
    echo -e "${GREEN}✅ Backend listo${NC}"
else
    echo -e "${GREEN}✅ Dependencias del backend ya instaladas${NC}"
fi

# Verificar dependencias del frontend (solo si faltan)
if [ ! -d "node_modules" ]; then
    echo -e "\n${BLUE}📦 Instalando dependencias del frontend...${NC}"
    npm install --silent
    echo -e "${GREEN}✅ Frontend listo${NC}"
else
    echo -e "${GREEN}✅ Dependencias del frontend ya instaladas${NC}"
fi

# Función para limpiar procesos al salir
cleanup() {
    echo -e "\n${YELLOW}🛑 Deteniendo servicios...${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
    wait $BACKEND_PID $FRONTEND_PID 2>/dev/null || true
    echo -e "${GREEN}✅ Servicios detenidos${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Iniciar backend y frontend en paralelo
echo -e "\n${BLUE}🚀 Iniciando servicios...${NC}"

# Backend
cd backend
npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Frontend (inicia inmediatamente, no espera backend)
npm run dev > frontend.log 2>&1 &
FRONTEND_PID=$!

# Verificación rápida del backend (no bloquea)
echo -e "${YELLOW}⏳ Verificando servicios...${NC}"
sleep 2

# Verificación rápida (solo 3 intentos)
BACKEND_READY=false
for i in {1..3}; do
    if curl -s http://localhost:3001/health >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend listo${NC}"
        BACKEND_READY=true
        break
    fi
    sleep 1
done

if [ "$BACKEND_READY" = false ]; then
    echo -e "${YELLOW}⏳ Backend iniciando... (puede tardar unos segundos más)${NC}"
fi

echo -e "${GREEN}✅ Frontend iniciando...${NC}"

echo -e "\n${GREEN}════════════════════════════════════════${NC}"
echo -e "${GREEN}✅ BBVA SPO Generator está ejecutándose${NC}"
echo -e "${GREEN}════════════════════════════════════════${NC}"
echo -e "\n${BLUE}📍 URLs:${NC}"
echo -e "   Frontend: ${GREEN}http://localhost:3000${NC}"
echo -e "   Backend:  ${GREEN}http://localhost:3001${NC}"
echo -e "   Health:   ${GREEN}http://localhost:3001/health${NC}"
echo -e "\n${YELLOW}💡 Presiona Ctrl+C para detener todos los servicios${NC}\n"

# Mostrar estado rápido
echo -e "\n${BLUE}📊 Estado:${NC}"
if ps -p $BACKEND_PID > /dev/null 2>&1; then
    echo -e "   Backend:  ${GREEN}✓ Ejecutándose${NC}"
else
    echo -e "   Backend:  ${RED}✗ No iniciado${NC}"
fi

if ps -p $FRONTEND_PID > /dev/null 2>&1; then
    echo -e "   Frontend: ${GREEN}✓ Ejecutándose${NC}"
else
    echo -e "   Frontend: ${RED}✗ No iniciado${NC}"
fi

echo -e "\n${YELLOW}💡 Ver logs: tail -f backend.log frontend.log${NC}\n"

# Mantener el script ejecutándose
wait $BACKEND_PID $FRONTEND_PID
