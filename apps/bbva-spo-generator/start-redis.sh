#!/bin/bash

# Script rápido para iniciar Redis

export PATH="$HOME/.local/bin:$PATH"

if command -v redis-server >/dev/null 2>&1 || [ -f ~/.local/bin/redis-server ]; then
    REDIS_CMD=$(command -v redis-server || echo "$HOME/.local/bin/redis-server")
    
    # Verificar si Redis ya está ejecutándose
    if redis-cli -p 6379 ping >/dev/null 2>&1 || "$HOME/.local/bin/redis-cli" -p 6379 ping >/dev/null 2>&1; then
        echo "✅ Redis ya está ejecutándose"
        exit 0
    fi
    
    echo "🚀 Iniciando Redis..."
    $REDIS_CMD --daemonize yes --port 6379
    
    sleep 1
    
    if redis-cli -p 6379 ping >/dev/null 2>&1 || "$HOME/.local/bin/redis-cli" -p 6379 ping >/dev/null 2>&1; then
        echo "✅ Redis iniciado correctamente"
    else
        echo "⚠️  Redis puede necesitar iniciarse manualmente"
    fi
else
    echo "❌ Redis no está instalado. Ejecuta ./install-redis.sh primero"
    exit 1
fi
