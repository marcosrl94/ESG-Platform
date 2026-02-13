# ESG Platform 360

**Apoyo integral para gestores comerciales y analistas de riesgos en sostenibilidad**

Monorepo unificado que combina las fortalezas de Physical Risk, DNSH, Advisory y SPO en una experiencia 360º para tomar mejores decisiones de financiación sostenible.

---

## 🎯 Narrativa 360

| Persona | Necesidad | Apps que lo cubren |
|---------|-----------|--------------------|
| **Gestor comercial** | Evaluar operaciones, recomendar productos (Green Loan, SLL), generar pitch | Greenflow Advisor, DNSH Evaluator |
| **Analista de riesgos** | Riesgo físico, overlays, covenant monitoring, taxonomy | PRi (Physical Risk), DNSH Evaluator |
| **Equipo sostenibilidad** | SPO, evidencias, cumplimiento BBVA/ICMA | BBVA SPO Generator, DNSH Evaluator |
| **Todos** | Visión unificada cliente → operación → asset | DNSH (mapa, dashboard) |

---

## Estructura

```
ESG Platform 360/
├── apps/
│   ├── PRi---Admission-guidelines/   # Physical Risk + Pricing engine
│   ├── ecoinvest-dnsh-evaluator/     # DNSH + Backend (Railway)
│   ├── greenflow-advisor/            # Advisory + Rule/Maturity engines
│   └── bbva-spo-generator/           # SPO + IA
├── packages/
│   ├── shared-types/                 # Tipos Core Domain
│   ├── api-client/                  # Cliente API
│   ├── shared-schemas/              # Schemas Zod
│   ├── theme/                       # Design tokens unificados
│   ├── ui/                          # LayoutShell, ThemeProvider
│   └── engines/                     # Contratos motores (pricing, rules)
└── package.json
```

---

## Unificación técnica

### Tema y UI
- **`@esg-platform/theme`**: Tokens de color, `getThemeClasses()`, variables CSS
- **`@esg-platform/ui`**: `LayoutShell`, `ESGThemeProvider` — shell común para todas las apps

### Motores (origen único)
- **Pricing/Stress** → `apps/PRi---Admission-guidelines/src/services/financial/`
- **Rule/Maturity** → `apps/greenflow-advisor/services/`
- **AI/Gen** → DNSH Evaluator (Gemini), BBVA SPO (backend)

Las apps consumen estos motores; `@esg-platform/engines` define los contratos para futura extracción.

---

## Inicio Rápido

```bash
npm install
npm run build:packages

# Hub principal (login + selector de módulos estilo Salesforce 360)
npm run dev:hub        # → http://localhost:4000
# Credenciales demo: demo@esg.local / demo123 (sin backend)

# Backend
npm run dev:backend

# Apps (módulos del hub)
npm run dev:dnsh        # DNSH Evaluator → http://localhost:3000
npm run dev:advisory    # Greenflow Advisor → http://localhost:3002 (LayoutShell + ThemeToggle)
npm run dev:physical-risk
npm run dev:bbva
```

**Flujo 360**: `npm run dev:hub` → Login → botón "Acceso demo" → App Launcher con tiles de módulos. Desde ahí accede a cada app.

---

## Bondades por app (conservadas)

| App | Fortalezas |
|-----|------------|
| **PRi** | Mapas MapLibre/Leaflet, pricing dinámico, stress calculator, clima layers |
| **DNSH** | Evaluación Do No Significant Harm, colaboración en tiempo real, mapa global |
| **Greenflow** | Motor de recomendaciones, madurez ESG, pitch comercial, ESRS |
| **BBVA SPO** | Generación SPO con IA, wizard, evidencia documental |

---

## Backend API

Producción: `https://dnsh-evaluator-production.up.railway.app`  
Ver [backend README](apps/ecoinvest-dnsh-evaluator/backend/README.md).

---

## Probar flujo end-to-end

1. **Arrancar todo:**
   ```bash
   npm install && npm run build:packages
   npm run dev:backend &
   npm run dev:hub
   ```

2. **Hub:** http://localhost:4000 → Login demo (`demo@esg.local` / `demo123`)

3. **cURLs de prueba (con backend en 3001):**
   ```bash
   # Crear cliente (core API, sin auth)
   curl -X POST http://localhost:3001/api/clients \
     -H "Content-Type: application/json" \
     -d '{"name":"Cliente Test","sector":"Energy"}'

   # Listar clientes
   curl http://localhost:3001/api/clients

   # Crear assessment (v1, requiere auth Bearer)
   curl -X POST http://localhost:3001/api/v1/assessments \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <token>" \
     -d '{"clientId":"<id>","type":"advisory","inputs":{},"version":"1.0"}'
   ```

---

## Deuda técnica y próximos pasos

- **Tipos:** Backend `clientRepository.interface` mantiene tipos locales; migrar a `@esg-platform/shared-types` cuando el backend tenga workspace link.
- **Auth demo:** Con `demo-token`, la API core (`/api`) funciona; la v1 requiere JWT real. Assessment Run en Journey requiere auth.
- **Schemas Zod:** Pendiente validación con zod en payloads de la API.
