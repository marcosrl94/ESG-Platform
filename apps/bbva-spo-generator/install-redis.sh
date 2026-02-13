#!/bin/bash

# Script para instalar Redis automáticamente en macOS

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🔧 Instalando Redis para BBVA SPO Generator...${NC}\n"

# Verificar si Redis ya está instalado
if command -v redis-server >/dev/null 2>&1; then
    echo -e "${GREEN}✅ Redis ya está instalado${NC}"
    redis-server --version
    echo ""
    echo -e "${BLUE}🚀 Iniciando Redis...${NC}"
    redis-server --daemonize yes 2>/dev/null || brew services start redis 2>/dev/null || echo "Inicia Redis manualmente: redis-server"
    exit 0
fi

# Método 1: Intentar con Homebrew
if command -v brew >/dev/null 2>&1 || [ -f /opt/homebrew/bin/brew ] || [ -f /usr/local/bin/brew ]; then
    echo -e "${BLUE}📦 Instalando Redis con Homebrew...${NC}"
    BREW_CMD=$(command -v brew || echo "/opt/homebrew/bin/brew" || echo "/usr/local/bin/brew")
    $BREW_CMD install redis
    $BREW_CMD services start redis
    echo -e "${GREEN}✅ Redis instalado y ejecutándose${NC}"
    exit 0
fi

# Método 2: Intentar con Docker
if command -v docker >/dev/null 2>&1; then
    echo -e "${BLUE}🐳 Instalando Redis con Docker...${NC}"
    
    # Verificar si el contenedor ya existe
    if docker ps -a --format '{{.Names}}' | grep -q "^redis-bbva$"; then
        echo -e "${YELLOW}⚠️  Contenedor redis-bbva ya existe${NC}"
        if docker ps --format '{{.Names}}' | grep -q "^redis-bbva$"; then
            echo -e "${GREEN}✅ Redis (Docker) ya está ejecutándose${NC}"
            exit 0
        else
            echo -e "${BLUE}🔄 Iniciando contenedor existente...${NC}"
            docker start redis-bbva
            sleep 2
            if docker ps --format '{{.Names}}' | grep -q "^redis-bbva$"; then
                echo -e "${GREEN}✅ Redis iniciado${NC}"
                exit 0
            fi
        fi
    else
        echo -e "${BLUE}📥 Descargando imagen Redis...${NC}"
        docker pull redis:7-alpine
        docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine
        sleep 2
        if docker ps --format '{{.Names}}' | grep -q "^redis-bbva$"; then
            echo -e "${GREEN}✅ Redis instalado y ejecutándose en Docker${NC}"
            exit 0
        else
            echo -e "${RED}❌ Error al iniciar Redis con Docker${NC}"
        fi
    fi
fi

# Método 3: Instalación manual desde código fuente
echo -e "${YELLOW}⚠️  Homebrew y Docker no están disponibles${NC}"
echo -e "${BLUE}📥 Intentando instalación manual...${NC}"

# Crear directorio temporal
TMP_DIR=$(mktemp -d)
cd "$TMP_DIR"

echo -e "${BLUE}📥 Descargando Redis...${NC}"
curl -L https://download.redis.io/redis-stable.tar.gz -o redis.tar.gz 2>/dev/null || {
    echo -e "${RED}❌ Error al descargar Redis${NC}"
    echo -e "\n${YELLOW}📋 Instrucciones manuales:${NC}"
    echo -e "1. Instala Homebrew: /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    echo -e "2. Luego ejecuta: brew install redis && brew services start redis"
    echo -e "\nO instala Docker Desktop desde: https://www.docker.com/products/docker-desktop"
    exit 1
}

echo -e "${BLUE}📦 Extrayendo...${NC}"
tar xzf redis.tar.gz
cd redis-stable

echo -e "${BLUE}🔨 Compilando Redis...${NC}"
make 2>&1 | tail -5

if [ -f src/redis-server ]; then
    echo -e "${GREEN}✅ Redis compilado${NC}"
    
    # Copiar a /usr/local/bin (requiere sudo)
    echo -e "${BLUE}📋 Para completar la instalación, ejecuta:${NC}"
    echo -e "sudo cp src/redis-server src/redis-cli /usr/local/bin/"
    echo -e "sudo mkdir -p /usr/local/etc"
    echo -e "sudo cp redis.conf /usr/local/etc/"
    echo -e "redis-server --daemonize yes"
    
    # Intentar sin sudo primero
    mkdir -p ~/.local/bin 2>/dev/null
    cp src/redis-server src/redis-cli ~/.local/bin/ 2>/dev/null && {
        echo -e "${GREEN}✅ Redis instalado en ~/.local/bin${NC}"
        echo -e "${BLUE}💡 Agrega ~/.local/bin a tu PATH:${NC}"
        echo -e "export PATH=\"\$HOME/.local/bin:\$PATH\""
        echo -e "\n${BLUE}🚀 Iniciando Redis...${NC}"
        ~/.local/bin/redis-server --daemonize yes
    }
else
    echo -e "${RED}❌ Error al compilar Redis${NC}"
    echo -e "\n${YELLOW}📋 Instrucciones manuales:${NC}"
    echo -e "1. Instala Homebrew: /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    echo -e "2. Luego ejecuta: brew install redis && brew services start redis"
    exit 1
fi

# Limpiar
cd /
rm -rf "$TMP_DIR"

echo -e "\n${GREEN}✅ Instalación completada${NC}"
echo -e "${BLUE}🔍 Verificando Redis...${NC}"
sleep 1
redis-cli ping 2>/dev/null && echo -e "${GREEN}✅ Redis está funcionando${NC}" || echo -e "${YELLOW}⚠️  Redis puede necesitar iniciarse manualmente${NC}"
