# GreenFlow Advisor

Sistema de asesoramiento para estructurar financiación sostenible basado en los estándares BBVA.

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+ y npm instalados
- Git (opcional)

### Instalación

1. **Instalar dependencias:**
```bash
npm install
```

Esto instalará:
- React 19.2.3
- React DOM 19.2.3
- Recharts (gráficos)
- Lucide React (iconos)
- Vite (build tool)
- TypeScript
- Tipos de React (@types/react, @types/react-dom)

2. **Ejecutar en modo desarrollo:**
```bash
npm run dev
```

El servidor se iniciará en `http://localhost:3000`

### Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción

## 📁 Estructura del Proyecto

```
greenflow-advisor/
├── components/          # Componentes React
│   ├── Dashboard.tsx
│   ├── CaseDetail.tsx
│   ├── MaturityAnalysis.tsx
│   ├── PitchGenerator.tsx
│   └── ...
├── data/               # Datos y catálogos
│   ├── bbva_standards.ts
│   ├── catalogs.ts
│   ├── kpi_linked_criteria.ts
│   ├── materiality.ts
│   └── maturity_models.ts
├── services/           # Motores de lógica
│   ├── ruleEngine.ts
│   └── MaturityEngine.ts
├── types.ts            # Definiciones TypeScript
├── App.tsx             # Componente principal
├── index.tsx          # Punto de entrada
├── index.html         # HTML base
└── vite.config.ts     # Configuración Vite
```

## ✨ Características

- **Análisis de Materialidad**: Evaluación de doble materialidad según ESRS
- **Diagnóstico de Madurez**: Cuestionario dinámico basado en temas materiales
- **Motor de Recomendaciones**: Sugerencias de productos (Green Loan, SLL, etc.)
- **Generación de Pitch**: Scripts comerciales personalizados
- **Cumplimiento BBVA**: Validación según estándares internos BBVA
- **Criterios KPI-Linked**: Validación según Principios ICMA/LMA

## 🔧 Solución de Problemas

### Error: "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Error: "Port 3000 already in use"
Modifica el puerto en `vite.config.ts` o mata el proceso:
```bash
lsof -ti:3000 | xargs kill
```

### Error de permisos npm
```bash
sudo npm install
```
O mejor aún, usa un gestor de versiones de Node como `nvm` o `fnm`.

## 📚 Documentación

El sistema está basado en:
- **Norma de criterios de elegibilidad de soluciones sostenibles 2.0 BBVA**
- Principios ICMA (Bonos Verdes/Sostenibles)
- Principios LMA (Préstamos Verdes/Sostenibles)
- Estándares ESRS (European Sustainability Reporting Standards)

## 🎯 Uso

1. Crear un nuevo caso desde el Dashboard
2. Completar el formulario con información del cliente
3. Ejecutar análisis de madurez (opcional)
4. Revisar recomendaciones generadas
5. Generar pitch comercial y term sheet
