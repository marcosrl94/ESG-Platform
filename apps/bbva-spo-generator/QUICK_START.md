# ⚡ Inicio Rápido

## 🚀 Método Más Rápido (Recomendado)

### Versión Ultra-Rápida (sin verificaciones):
```bash
./start-fast.sh
```

O con npm:
```bash
npm run start:fast
```

**Inicia en ~3 segundos** - Solo inicia los servicios sin verificaciones extensas.

---

## 🐢 Versión Completa (con verificaciones)

### macOS/Linux:
```bash
./start.sh
```

### Windows:
```powershell
.\start.ps1
```

### O con npm:
```bash
npm start
```

---

## ⚙️ Comparación

| Método | Velocidad | Verificaciones | Recomendado para |
|--------|-----------|----------------|------------------|
| `start-fast.sh` | ⚡⚡⚡ Muy rápido (~3s) | Mínimas | Desarrollo diario |
| `start.sh` | 🐢 Normal (~15-30s) | Completas | Primera vez / Producción |

---

## 📝 Configuración Inicial (Solo Primera Vez)

1. **API Key de Gemini:**
   - Obtén una en: https://aistudio.google.com/app/apikey
   - Crea `backend/.env` con:
     ```env
     GEMINI_API_KEY=tu_key_aqui
     REDIS_HOST=localhost
     REDIS_PORT=6379
     ```

2. **Redis:**
   - El script lo iniciará automáticamente con Docker
   - O instala Redis localmente

---

## ✅ Verificación

Después de ejecutar, deberías ver:

```
✅ Servicios iniciados

📍 Frontend: http://localhost:3000
📍 Backend:  http://localhost:3001
```

Abre http://localhost:3000 en tu navegador.

---

## 🛑 Detener

Presiona `Ctrl+C` en la terminal.

---

## 💡 Tips

- **Primera vez:** Usa `./start.sh` para verificaciones completas
- **Desarrollo diario:** Usa `./start-fast.sh` para inicio rápido
- **Ver logs:** `tail -f backend.log frontend.log`
- **Solo backend:** `npm run start:backend`
- **Solo frontend:** `npm run start:frontend`

---

## 🐛 Problemas

**"Redis no está disponible"**
```bash
docker start redis-bbva
# o
docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine
```

**Puerto ocupado**
```bash
# macOS/Linux
lsof -ti:3001 | xargs kill
lsof -ti:3000 | xargs kill

# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```
