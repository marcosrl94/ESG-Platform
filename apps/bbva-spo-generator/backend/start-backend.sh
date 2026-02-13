#!/bin/bash

# Script para iniciar el backend con verificación de Redis

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🔧 Iniciando Backend BBVA SPO Generator...${NC}\n"

# Verificar Redis
if command -v redis-cli >/dev/null 2>&1; then
    if redis-cli ping >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Redis está ejecutándose${NC}"
    else
        echo -e "${YELLOW}⚠️  Redis no está ejecutándose${NC}"
        echo -e "${YELLOW}   Inicia Redis con: redis-server${NC}"
        echo -e "${YELLOW}   O con Docker: docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine${NC}\n"
    fi
elif command -v docker >/dev/null 2>&1; then
    if docker ps --format '{{.Names}}' | grep -q "^redis-bbva$"; then
        echo -e "${GREEN}✅ Redis (Docker) está ejecutándose${NC}"
    else
        echo -e "${YELLOW}⚠️  Contenedor Redis no encontrado${NC}"
        echo -e "${BLUE}🔄 Intentando iniciar Redis con Docker...${NC}"
        docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine 2>/dev/null
        sleep 2
        if docker ps --format '{{.Names}}' | grep -q "^redis-bbva$"; then
            echo -e "${GREEN}✅ Redis iniciado${NC}"
        else
            echo -e "${RED}❌ No se pudo iniciar Redis${NC}"
            exit 1
        fi
    fi
else
    echo -e "${RED}❌ Redis no está disponible y Docker no está instalado${NC}"
    echo -e "${YELLOW}   Instala Redis o Docker para continuar${NC}"
    exit 1
fi

# Verificar .env
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  Archivo .env no encontrado${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${BLUE}📝 Creado .env desde .env.example${NC}"
        echo -e "${YELLOW}⚠️  IMPORTANTE: Edita .env y agrega tu GEMINI_API_KEY${NC}\n"
    fi
fi

# Verificar dependencias
if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}📦 Instalando dependencias...${NC}"
    npm install
fi

# Iniciar backend
echo -e "\n${BLUE}🚀 Iniciando servidor backend...${NC}\n"
npm run dev
