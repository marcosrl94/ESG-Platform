# 🔑 Configurar Gemini API

## Estado Actual

❌ **Gemini NO está conectado** - Falta configurar la API key

Los logs del backend muestran:
```
⚠️  GEMINI_API_KEY no está configurada
```

## Pasos para Conectar Gemini

### 1. Obtener API Key de Google Gemini

1. Ve a: https://aistudio.google.com/app/apikey
2. Inicia sesión con tu cuenta de Google
3. Crea una nueva API key
4. Copia la API key (formato: `AIza...`)

### 2. Configurar en el Backend

Edita el archivo `backend/.env`:

```bash
cd backend
nano .env  # o usa tu editor preferido
```

Cambia esta línea:
```env
GEMINI_API_KEY=tu_api_key_aqui
```

Por tu API key real:
```env
GEMINI_API_KEY=AIzaSyC...tu_api_key_real_aqui
```

### 3. Reiniciar el Backend

Después de guardar el archivo `.env`, reinicia el backend:

```bash
# Si está ejecutándose, deténlo (Ctrl+C)
# Luego reinicia:
cd backend
npm run dev
```

### 4. Verificar Conexión

Deberías ver en los logs:
- ✅ Sin advertencias de "GEMINI_API_KEY no está configurada"
- ✅ El backend funcionando normalmente

## Funciones que Requieren Gemini

Una vez configurado, estas funciones usarán Gemini:

- ✅ **Análisis de Documentos** (`/api/documents/analyze`)
- ✅ **Generación de SPO** (`/api/spo/generate`)
- ✅ **Análisis de Compliance** (`/api/compliance/analyze`)
- ✅ **Cálculo de Materialidad** (`/api/analysis/materiality`)

## Modelo Utilizado

El backend usa: **`gemini-3-flash-preview`**

## Seguridad

⚠️ **IMPORTANTE**: 
- Nunca subas el archivo `.env` a Git
- El archivo `.env` ya está en `.gitignore`
- Mantén tu API key segura y privada

## Troubleshooting

### Error: "GEMINI_API_KEY no está configurada"
- Verifica que el archivo `.env` existe en `backend/.env`
- Verifica que la variable se llama exactamente `GEMINI_API_KEY`
- Reinicia el backend después de cambiar `.env`

### Error: "Invalid API key"
- Verifica que copiaste la API key completa
- Asegúrate de que no hay espacios extra
- Verifica que la API key es válida en https://aistudio.google.com/app/apikey

### El backend no lee los cambios en .env
- Asegúrate de reiniciar el backend completamente
- Verifica que estás editando `backend/.env` (no otro archivo)
- El backend usa `dotenv.config()` que carga el archivo al inicio
