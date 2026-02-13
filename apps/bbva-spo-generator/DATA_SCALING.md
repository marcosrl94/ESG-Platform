# 📊 Escalado de Datos - Compañías y Deals

## ✅ Cambios Realizados

### 1. Tipos Expandidos

**CompanyProfile** ahora incluye:
- ✅ Información financiera (revenue, employees, headquarters)
- ✅ Ratings ESG (esgRating, esgProvider, certifications)
- ✅ Metas de sostenibilidad (carbonNeutral, netZeroTarget)
- ✅ Perfil de riesgo (riskLevel, creditRating)
- ✅ Metadata (tags, notes, timestamps)

**DealStructure** ahora incluye:
- ✅ Detalles financieros (amount, currency, tenor, interestRate, margin)
- ✅ Fechas importantes (signingDate, maturityDate, firstDrawdownDate)
- ✅ Estado del deal (dealStatus, dealStage)
- ✅ Información del equipo (relationshipManager, dealTeam, syndicateMembers)
- ✅ Código interno (dealCode)

### 2. Base de Datos de Ejemplo

**8 Compañías** con información completa:
- Iberia Renewables (Energy - Renewable)
- Grupo Fernando Corral (Food & Agriculture)
- Cementos del Norte (Construction Materials)
- Solaris Energy Solutions (Energy - Solar)
- AgroVerde Cooperative (Food & Agriculture - Organic)
- EcoWaste Management (Waste Management)
- HydroGen Power (Energy - Green Hydrogen)
- SteelWorks Transition (Manufacturing - Steel)

**8 Deals** con información detallada:
- Proyectos de financiación verde
- Sustainability Linked Loans
- Transition Loans
- Diferentes estados (Active, Pipeline)

### 3. Repositorio de Datos

**`services/dataRepository.ts`** (Frontend) y **`backend/src/data/repository.ts`** (Backend):
- ✅ Gestión completa de compañías y deals
- ✅ Búsqueda y filtrado avanzado
- ✅ Estadísticas agregadas
- ✅ CRUD completo

### 4. APIs del Backend

**`/api/companies`**:
- `GET /api/companies` - Lista con filtros (search, sector, riskLevel, esgRating, tags)
- `GET /api/companies/:id` - Obtiene compañía por ID
- `GET /api/companies/:id/deals` - Deals de una compañía
- `POST /api/companies` - Crea nueva compañía
- `PUT /api/companies/:id` - Actualiza compañía

**`/api/deals`**:
- `GET /api/deals` - Lista con filtros (search, segment, productType, dealStatus, amount range)
- `GET /api/deals/:id` - Obtiene deal por ID (con información de compañía)
- `GET /api/deals/stats/summary` - Estadísticas agregadas
- `POST /api/deals` - Crea nuevo deal
- `PUT /api/deals/:id` - Actualiza deal

### 5. Servicios del Frontend

**`services/api.ts`** actualizado con:
- ✅ `getCompanies()` - Con filtros opcionales
- ✅ `getCompany()` - Por ID
- ✅ `getCompanyDeals()` - Deals de una compañía
- ✅ `getDeals()` - Con filtros opcionales
- ✅ `getDeal()` - Por ID
- ✅ `getDealStats()` - Estadísticas

## 📁 Estructura de Archivos

```
data/
├── companies.json    # 8 compañías con información completa
└── deals.json        # 8 deals con información detallada

services/
└── dataRepository.ts # Repositorio del frontend

backend/src/
├── data/
│   └── repository.ts    # Repositorio del backend
└── routes/
    ├── companies.routes.ts
    └── deals.routes.ts
```

## 🚀 Uso

### Desde el Frontend

```typescript
import { getCompanies, getDeals, getCompanyDeals } from './services/api';

// Obtener todas las compañías
const companies = await getCompanies();

// Buscar compañías
const results = await getCompanies({ search: 'renewable' });

// Filtrar por sector
const energyCompanies = await getCompanies({ sector: 'Energy' });

// Obtener deals de una compañía
const deals = await getCompanyDeals('comp-001');

// Filtrar deals
const activeDeals = await getDeals({ dealStatus: 'Active' });
```

### Desde el Backend

```bash
# Obtener todas las compañías
GET http://localhost:3001/api/companies

# Buscar compañías
GET http://localhost:3001/api/companies?search=renewable

# Filtrar por sector y riesgo
GET http://localhost:3001/api/companies?sector=Energy&riskLevel=Low

# Obtener deals activos
GET http://localhost:3001/api/deals?dealStatus=Active

# Estadísticas
GET http://localhost:3001/api/deals/stats/summary
```

## 📈 Estadísticas Disponibles

- Total de compañías
- Total de deals
- Deals por estado
- Compañías por sector
- Monto total de deals

## 🔍 Capacidades de Búsqueda

**Compañías:**
- Por nombre
- Por sector/subsector
- Por tags
- Por nivel de riesgo
- Por rating ESG

**Deals:**
- Por producto bancario
- Por código de deal
- Por tags
- Por segmento
- Por tipo de producto
- Por estado
- Por rango de monto

## 🎯 Próximos Pasos

- [ ] Agregar más compañías y deals
- [ ] Implementar paginación
- [ ] Agregar ordenamiento
- [ ] Crear componentes UI para visualizar esta información
- [ ] Agregar gráficos y visualizaciones
- [ ] Implementar exportación de datos
