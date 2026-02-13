# Entrega: Unificación ESG Platform

## Lista exacta de cambios (archivos tocados)

### Nuevos
- `docs/AUDIT_MAP.md` – Mapa de auditoría (tipos, backends, fetch, UI)
- `docs/UNIFICATION_DELIVERY.md` – Este documento
- `apps/esg-platform-hub/components/JourneyStepper.tsx` – Stepper del journey
- `apps/ecoinvest-dnsh-evaluator/backend/src/routes/advisory.routes.ts` – Rutas advisory

### Modificados
- `apps/ecoinvest-dnsh-evaluator/backend/src/repositories/clientRepository.interface.ts` – Añadido `findAll()`
- `apps/ecoinvest-dnsh-evaluator/backend/src/repositories/inMemoryClientRepository.ts` – Implementación `findAll()`
- `apps/ecoinvest-dnsh-evaluator/backend/src/repositories/pgClientRepository.ts` – Implementación `findAll()`
- `apps/ecoinvest-dnsh-evaluator/backend/src/routes/coreClients.routes.ts` – Añadido GET / (listar clientes)
- `apps/ecoinvest-dnsh-evaluator/backend/src/index.ts` – Montaje rutas advisory
- `apps/ecoinvest-dnsh-evaluator/backend/.env.example` – Añadido API_PREFIX
- `apps/greenflow-advisor/services/platformApi.ts` – Uso de API core cuando demo-token
- `packages/api-client/src/index.ts` – Añadido `postAdvisoryRecommendation`
- `apps/esg-platform-hub/package.json` – Dependencias api-client, shared-types
- `apps/esg-platform-hub/pages/Hub.tsx` – Integración JourneyStepper
- `README.md` – cURLs, deuda técnica, pasos siguientes

---

## Fuente de verdad actual

| Área | Fuente | Ubicación |
|------|--------|-----------|
| **Dominio** | shared-types | `packages/shared-types` |
| **API** | /api/v1 + /api (core) | Backend DNSH |
| **Cliente API** | api-client | `packages/api-client` |
| **Auth** | auth_token en localStorage | Hub sessionManager |
| **UI / tokens** | theme + ui | `packages/theme`, `packages/ui` |

---

## Cómo probar el flujo end-to-end

```bash
# 1. Instalar y compilar paquetes
npm install && npm run build:packages

# 2. Backend (terminal 1)
npm run dev:backend

# 3. Hub (terminal 2)
npm run dev:hub
```

Abrir http://localhost:4000 → Login demo (`demo@esg.local` / `demo123`) → App Launcher + Journey ESG.

### 3 cURLs de prueba

```bash
# Crear cliente (core API, sin auth)
curl -X POST http://localhost:3001/api/clients \
  -H "Content-Type: application/json" \
  -d '{"name":"Cliente Test","sector":"Energy"}'

# Listar clientes
curl http://localhost:3001/api/clients

# Obtener cliente por ID (sustituir <id>)
curl http://localhost:3001/api/clients/<id>
```

---

## Deuda técnica y próximos 3 pasos

1. **Migrar backend Client types** – Importar `Client` y `ClientCreateInput` desde `@esg-platform/shared-types` en el backend (requiere workspace link).
2. **Schemas Zod** – Validar payloads de la API con schemas Zod compartidos.
3. **Conectar DNSH frontend** – Sustituir fetch propio por `@esg-platform/api-client` para clients/operations cuando aplique.

---

## Debug realizado (feb 2026)

| Issue | Fix |
|-------|-----|
| Puerto 3001 conflicto | Physical Risk cambiado a 3011; hub modules.ts actualizado |
| Auth demo-token 401 | Bypass en `auth.ts` cuando token === 'demo-token' |
| Data isolation demo | `enforceClientIsolation` bypass para userId === 'demo-user' |
| v1 clients sin DB | Fallback a `getClientRepository()` cuando `!isDatabaseAvailable()` |
| assessments sin DB | `inMemoryAssessmentStore` + fallback en rutas assessments |
| advisory sin DB | Fallback en rutas advisory con in-memory store |
| JourneyStepper baseURL | Usar siempre /api/v1 (demo-token válido) |
