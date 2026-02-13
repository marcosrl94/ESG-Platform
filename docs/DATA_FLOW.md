# Flujo de datos ESG Platform 360

## Arquitectura

```
                    ┌─────────────────────────────────────┐
                    │         HUB (puerto 4000)             │
                    │  Login / App Launcher                 │
                    │  Pasa auth_token en hash al módulo    │
                    └─────────────────────────────────────┘
                                      │
        ┌─────────────────────────────┼─────────────────────────────┐
        │                             │                             │
        ▼                             ▼                             ▼
┌──────────────┐             ┌──────────────┐             ┌──────────────┐
│ DNSH         │             │ Greenflow    │             │ Physical Risk │
│ Evaluator    │             │ Advisor     │             │ (PRi)        │
│ :3000        │             │ :3002       │             │ :3001         │
└──────┬───────┘             └──────┬───────┘             └──────┬───────┘
       │                             │                             │
       │     @esg-platform/api-client (auth_token en localStorage)   │
       │                             │                             │
       └─────────────────────────────┼─────────────────────────────┘
                                     │
                                     ▼
                    ┌─────────────────────────────────────┐
                    │   Backend DNSH (puerto 3001)        │
                    │   /api/v1/clients, operations,      │
                    │   assessments, auth, evaluations    │
                    └─────────────────────────────────────┘
```

## Dependencias de datos

| Módulo       | Consume desde backend                  | Produce                         |
|-------------|----------------------------------------|----------------------------------|
| DNSH        | clients, operations, assets, evaluations | Evaluaciones DNSH por asset     |
| Greenflow   | clients, assessments (type=advisory)   | Cases, recomendaciones, SPO      |
| Physical Risk | (opcional) clients, operations       | Overlays, exposición             |
| BBVA SPO    | (opcional) clients                     | SPO documental                   |

## Sesión compartida

1. **Hub demo**: `demo@esg.local` / `demo123` → token local, no válido para API.
2. **Hub real**: Login → `auth_token` en localStorage del Hub.
3. **Navegación**: Al hacer clic en un módulo interno, el Hub añade `#esg_token=XXX` a la URL.
4. **Módulo**: En `index.tsx` lee el hash, guarda el token en su localStorage y limpia la URL.
5. **Mismo dominio**: En producción, si todo está bajo `app.esg.com`, el localStorage se comparte sin pasar token.

## Variables de entorno

En cada app que use la API:

```bash
VITE_API_URL=http://localhost:3001/api/v1
```

Para producción (Railway):

```bash
VITE_API_URL=https://dnsh-evaluator-production.up.railway.app/api/v1
```

## Inicio en desarrollo

```bash
# 1. Backend
npm run dev:backend

# 2. Hub
npm run dev:hub

# 3. Módulos (en terminales separadas)
npm run dev:dnsh
npm run dev:advisory
```

Hub: http://localhost:4000 → Login demo → App Launcher → clic en Greenflow/DNSH.
