# Guía de Instalación - Solución de Problemas

## ⚠️ Error: "vite: command not found" o "EPERM"

Este error indica que las dependencias no están instaladas o hay un problema de permisos con npm.

## 🔧 Soluciones

### Opción 1: Instalar dependencias (Recomendado)

Ejecuta en tu terminal:

```bash
cd ~/Desktop/Apps/greenflow-advisor
npm install
```

### Opción 2: Si hay problemas de permisos

**Solución A: Usar npx directamente**
```bash
npx vite
```

**Solución B: Reinstalar npm (si el problema persiste)**
```bash
# Usar nvm (recomendado)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install --lts
nvm use --lts

# Luego instalar dependencias
npm install
```

**Solución C: Usar yarn como alternativa**
```bash
# Instalar yarn si no lo tienes
npm install -g yarn

# Instalar dependencias con yarn
yarn install

# Ejecutar con yarn
yarn dev
```

**Solución D: Limpiar cache de npm**
```bash
npm cache clean --force
npm install
```

### Opción 3: Verificar instalación de Node/npm

```bash
# Verificar versiones
node --version  # Debe ser 18+
npm --version   # Debe ser 9+

# Si no están instalados, instalar Node.js desde nodejs.org
```

## ✅ Verificación

Después de instalar, verifica que `node_modules` existe:

```bash
ls -la node_modules | head -5
```

Si ves una lista de carpetas, las dependencias están instaladas correctamente.

## 🚀 Ejecutar el Proyecto

Una vez instaladas las dependencias:

```bash
npm run dev
```

El servidor debería iniciar en `http://localhost:3000`

## 📝 Notas

- **Node.js 18+** es requerido
- Si usas **nvm**, asegúrate de tener una versión activa: `nvm use 18` o `nvm use 20`
- El proyecto usa **Vite 6** como build tool

## 🆘 Si nada funciona

1. Verifica que tienes Node.js instalado: `node --version`
2. Intenta con una versión específica de Node usando nvm
3. Considera usar Docker si el problema persiste
