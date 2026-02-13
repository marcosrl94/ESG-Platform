# Mapa de Auditoría ESG Platform — Fuente de Verdad y Conflictos

## 1. Tipos duplicados / dispersos

| Entidad | Fuente de verdad actual | Ubicaciones conflictas | Estado |
|---------|--------------------------|------------------------|--------|
| **Client** | `@esg-platform/shared-types` (Client, ClientCreateInput) | Backend: `repositories/clientRepository.interface.ts` (duplicado local). Greenflow: `types/company.ts` Company (taxId, legalName…) vs Client (name, sector…). Greenflow `types.ts` CaseInput con clientName. | **Consolidar**: usar shared-types en todo. Company → compat con Client vía mapper |
| **Asset/Location** | `@esg-platform/shared-types` (Asset, AssetCreateInput) | Backend clients.routes usa `asset_type`, `lng` (snake_case). API devuelve `assetType`, `lon`. | Alineado con mapeo |
| **AssessmentRun** | `@esg-platform/shared-types` (AssessmentRun, AssessmentType) | Greenflow: Case como “assessment” con inputs/outputs propios. | Case = vista específica; AssessmentRun = registro genérico |
| **PhysicalRiskResult** | `@esg-platform/shared-types` | Ninguno en apps aún. | OK |
| **DNSHResult** | `@esg-platform/shared-types` | DNSH Evaluator posiblemente usa estructuras propias. | Revisar imports |
| **ActionPlan** | `@esg-platform/shared-types` | No usado en apps. | OK |
| **Case / CaseInput** | Greenflow `types.ts` (específico Advisory) | Extiende conceptualmente Client. `companyId` vincula a Client. | Mantener en Greenflow; `clientToCase` en platformApi como mapper |
| **Company** (circular) | Greenflow `types/company.ts`, `circular.ts` | Modelo rico (Opportunity, Contract, Advisory). | Dominio extendido; no reemplazar Client core |

---

## 2. Backends y endpoints

| App | ¿Tiene backend? | Endpoints existentes | Prefijo |
|-----|------------------|----------------------|---------|
| **ecoinvest-dnsh-evaluator** | Sí (Express) | auth, users, clients, operations, assets, evaluations, evidence, comments, tasks, notifications, subscriptions, organizations, **assessments**, **coreClients** | `/api/v1` (+ `/api/clients` core) |
| **bbva-spo-generator** | Sí (propio) | (generación SPO) | (propio) |
| **greenflow-advisor** | No | — | Consume DNSH backend |
| **esg-platform-hub** | No | — | Consume auth API |
| **climaterisk-ai / Physical Risk** | No | — | (por definir) |

### Endpoints core actuales

| Método | Ruta | Auth | Estado |
|--------|------|------|--------|
| GET | /api/clients | No (core) | ❌ No existe (solo POST, GET/:id) |
| POST | /api/clients | No | ✅ |
| GET | /api/clients/:id | No | ✅ |
| GET | /api/v1/clients | Sí | ✅ |
| POST | /api/v1/clients | Sí | ✅ |
| GET | /api/v1/clients/:id | Sí | ✅ |
| POST | /api/v1/assessments | Sí | ✅ |
| GET | /api/v1/assessments/:clientId | Sí | ✅ |
| POST | /api/v1/clients/:id/assets | Sí | ✅ |
| GET | /api/v1/advisory/:clientId/recommendations | — | ❌ No implementado |

---

## 3. Cómo se hace fetch/API en cada app

| App | Método | Cliente |
|-----|--------|---------|
| **greenflow-advisor** | `@esg-platform/api-client` (EsgApiClient) vía `services/platformApi.ts` | ✅ |
| **esg-platform-hub** | `services/api.ts` para auth (fetch/axios propio) | Propio para auth |
| **ecoinvest-dnsh-evaluator** | (front) Socket.IO + fetch a backend DNSH | No usa api-client |
| **bbva-spo-generator** | (propio) | No usa api-client |
| **climaterisk-ai** | Por auditar | — |

---

## 4. Librerías UI por app

| App | UI | Estilo |
|-----|----|--------|
| **esg-platform-hub** | Tailwind v4, Lucide | Dark (#0a0a0a), gradientes (#00ff88, #00a8ff) |
| **greenflow-advisor** | Tailwind (CDN), @esg-platform/ui (LayoutShell, ThemeToggle), Recharts | Usa theme + LayoutShell |
| **ecoinvest-dnsh-evaluator** | Tailwind v4, @esg-platform/ui | Usa theme + LayoutShell |
| **bbva-spo-generator** | Tailwind (CDN) | Inline config |
| **PRi (Physical Risk)** | Tailwind (CDN) | Inline config |

**Conflictos**: CDN vs PostCSS, configs inline vs `@tailwindcss/postcss`. Paquetes theme/ui existen pero no todas las apps los usan de forma homogénea.

---

## 5. Resumen fuente de verdad vs conflictos

| Área | Fuente de verdad | Conflictos |
|------|------------------|------------|
| **Dominio** | `packages/shared-types` | Client duplicado en backend repo; Company/Case en Greenflow |
| **API** | `/api/v1` + `/api/clients` (core) | Core sin GET list; advisory recommendations no implementado |
| **Cliente API** | `packages/api-client` | Solo Greenflow lo usa; hub auth propio |
| **Auth** | Hub sessionManager + auth_token | demo-token no válido para v1 (401) |
| **UI** | `packages/theme` + `packages/ui` | Uso inconsistente; CDN vs PostCSS |
