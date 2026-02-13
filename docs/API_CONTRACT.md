# Contrato API REST - ESG Platform Core

Contrato unificado para el backend Core. Rutas implementadas ✓ o planeadas ○.

## Base URL
- Producción: `https://dnsh-evaluator-production.up.railway.app/api/v1`
- Local: `http://localhost:3001/api/v1`

## Clients

| Método | Ruta | Descripción | Estado |
|--------|------|-------------|--------|
| POST | `/clients` | Crear cliente | ✓ |
| GET | `/clients/:id` | Obtener cliente | ✓ |
| PUT | `/clients/:id` | Actualizar cliente | ✓ |
| DELETE | `/clients/:id` | Eliminar cliente | ✓ |
| GET | `/clients/:id/assets` | Listar assets del cliente | ✓ |
| POST | `/clients/:id/assets` | Crear asset del cliente | ✓ |

## Assessments

| Método | Ruta | Descripción | Estado |
|--------|------|-------------|--------|
| POST | `/assessments` | Crear AssessmentRun | ✓ |
| GET | `/assessments/:clientId?type=` | Listar assessments por cliente | ✓ |
| POST | `/assessments/onboarding/:clientId` | Lanzar onboarding (alias) | ○ |
| POST | `/assessments/physical-risk/:clientId` | Lanzar physical risk (alias) | ○ |
| POST | `/assessments/dnsh/:clientId` | Lanzar DNSH (alias) | ○ |

Los alias son equivalentes a `POST /assessments` con `{ clientId, type, ... }`.

## Advisory

| Método | Ruta | Descripción | Estado |
|--------|------|-------------|--------|
| POST | `/advisory/:clientId/recommendations` | Obtener recomendaciones | ○ |

## Autenticación

Todas las rutas requieren:
```
Authorization: Bearer <JWT>
```

## Rutas existentes (sin cambios)

- `/auth/*` - Login, registro, refresh
- `/operations/*` - Operaciones/deals
- `/assets/*` - Assets a nivel operación (DNSH)
- `/evaluations/*` - Evaluaciones DNSH por asset
- `/evidence/*` - Documentos de evidencia
- `/comments/*`, `/tasks/*`, `/notifications/*`, `/users/*`, `/organizations/*`, `/subscriptions/*`
