#!/bin/bash

# Versión rápida - Inicia sin verificaciones extensas

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🚀 Inicio rápido...${NC}\n"

# Verificar Redis rápido con Docker
if command -v docker >/dev/null 2>&1; then
    docker ps --format '{{.Names}}' | grep -q "^redis-bbva$" || docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine 2>/dev/null
fi

# Iniciar servicios directamente
echo -e "${BLUE}🔧 Iniciando servicios...${NC}"

cd backend && npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

npm run dev > frontend.log 2>&1 &
FRONTEND_PID=$!

sleep 3

echo -e "\n${GREEN}✅ Servicios iniciados${NC}"
echo -e "\n📍 Frontend: ${GREEN}http://localhost:3000${NC}"
echo -e "📍 Backend:  ${GREEN}http://localhost:3001${NC}"
echo -e "\n${YELLOW}💡 Ctrl+C para detener${NC}\n"

# Cleanup
cleanup() {
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}
trap cleanup SIGINT SIGTERM

wait
