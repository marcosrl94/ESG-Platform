# Motor de Pricing Dinámico para Financiación Sostenible

**Versión:** 1.0  
**Rol:** Lead Quant + Credit Risk Architect | Product Owner Sustainable Finance  
**Objetivo:** Motor embebible en Business Conclusion para SLL, Green Loan, Transition Loan, Capex, PF, RCF+SPT, Factoring/Confirming sostenible.

---

## 1. ARQUITECTURA DEL MOTOR

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     PRICING ENGINE CORE                                   │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────────┐  ┌─────────────────┐             │
│  │  Product    │  │  Credit Base    │  │  Physical Risk   │             │
│  │  Adapter    │  │  Calculator     │  │  Overlay Engine  │             │
│  │  (por tipo) │  │  (PD/LGD/EL)    │  │  (hazard→ΔPD)    │             │
│  └──────┬──────┘  └────────┬────────┘  └────────┬─────────┘             │
│         │                  │                     │                        │
│         └──────────────────┼─────────────────────┘                        │
│                            ▼                                               │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │              ADAPTATION COMPENSATION MODULE                       │   │
│  │  bancability_score → credit | residual_risk_post → overlay_residual │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                            │                                              │
│                            ▼                                              │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │              PRICING AGGREGATOR                                  │   │
│  │  spread = base_curve + credit_premium + climate_addon - adapt_credit │
│  │  + floors/ceilings + eligibility                                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                            │                                              │
│                            ▼                                              │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐        │
│  │  Pricing Out    │  │  Covenants/SPT   │  │  Audit Trail     │        │
│  │  (spread, step) │  │  Generator      │  │  (explicación)   │        │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘        │
└─────────────────────────────────────────────────────────────────────────┘
         │                          │
         ▼                          ▼
┌─────────────────────┐    ┌─────────────────────┐
│  CONFIG TABLES      │    │  RULES ENGINE        │
│  hazard_mapping     │    │  limits, caps        │
│  curves, floors     │    │  risk appetite       │
└─────────────────────┘    └─────────────────────┘
```

### Componentes

| Componente | Responsabilidad |
|------------|-----------------|
| **ProductAdapter** | Mapea product_type a reglas (SLL step-down, RCF SPT, PF drawdown, etc.) |
| **CreditBaseCalculator** | PD_base, LGD, EAD → EL, RWA proxy |
| **PhysicalRiskOverlayEngine** | hazards → ΔPD_pre (y ΔLGD si aplica), AAL → overlay |
| **AdaptationCompensationModule** | bancability_score + residual_risk_post → crédito por adaptación |
| **PricingAggregator** | Combina inputs con floors/ceilings |
| **CovenantSPTGenerator** | Genera covenants y KPIs por producto |
| **AuditTrailBuilder** | Explicación bullet y trazabilidad |

---

## 2. ESPECIFICACIÓN MATEMÁTICA Y REGLAS

### 2.1 Notación

| Símbolo | Descripción |
|--------|-------------|
| PD_pre | PD base + overlay físico pre-adaptación |
| PD_post | PD post-adaptación (riesgo residual) |
| ΔPD_overlay_pre | Incremento PD por riesgo físico sin medidas |
| ΔPD_overlay_post | Incremento PD residual con medidas |
| AAL_pre | Pérdida anual esperada pre |
| AAL_post | Pérdida anual esperada post |
| B | Bancability score (0–100) |
| ρ_impl | Implementation risk (prob. plan no ejecutado) |

### 2.2 Overlay físico hazard → ΔPD

**Evitar doble contabilización:** AAL ya captura impacto; ΔPD es función de AAL y severity.

```
ΔPD_overlay_pre[h] = α_hazard[h] · (AAL_pre[h] / EAD) · severity_weight[h] · horizon_factor
ΔPD_overlay_pre_total = Σ ΔPD_overlay_pre[h]   (suma por hazard, no doble cuenta)
```

**Config:** `α_hazard[h]`, `severity_weight[h]`, `horizon_factor` en tabla.

### 2.3 Compensación por adaptación

```
ΔPD_overlay_post[h] = ΔPD_overlay_pre[h] · (1 - effectiveness[h]) · (1 - ρ_impl) + residual_risk[h]
```

- `effectiveness[h]`: reducción esperada por hazard (0–1)
- `residual_risk[h]`: incertidumbre post-adaptación (percentil conservador)

**Crédito por bancabilidad:**
```
adaptation_credit_bps = β · (B/100) · min(ΔPD_overlay_pre_total, cap_adapt_credit)
```
- `β`: bps máximos por bancabilidad (config)
- `cap_adapt_credit`: cap para evitar sobre-compensación (config)

### 2.4 Función de pricing

```
spread_recommended = funding_spread + base_margin
  + credit_risk_premium(PD_post, LGD, tenor)
  + climate_addon(ΔPD_overlay_post_total)
  - adaptation_credit(adaptation_credit_bps)
  + implementation_risk_penalty(ρ_impl)
```

**Floors y ceilings:**
```
spread_final = clamp(spread_recommended, floor_spread, ceiling_spread)
```

**Elegibilidad:** Si PD_post > threshold_red o overlay_residual > cap_overlay → no elegible para step-down (flag).

### 2.5 Step-down / Step-up

```
step_down_bps = γ · adaptation_credit_bps · eligibility_factor
step_up_bps = δ · (1 - SPT_achievement)   # si no cumple SPT
```

Triggers SPT: targets por KPI, fórmula de medición, año.

### 2.6 Política de compensación (explícita)

| Condición | Regla |
|-----------|-------|
| Overlay malo + plan excelente | B≥70, effectiveness alta → crédito hasta cap; step-down aplicable |
| Overlay malo + plan malo | B<50 → no compensación; spread = base + overlay total |
| Overlay medio + plan medio | Compensación parcial proporcional a B y effectiveness |
| Overlay bueno | Sin overlay significativo → spread ≈ base; step-down por producto |
| Implementation risk alto | ρ_impl > 0.3 → penalización; reducir crédito adaptación |

**Salvaguardas:**
- Máximo crédito = min(cap_adapt_credit, X% del overlay_pre)
- Nunca spread_final < floor (riesgo mínimo)
- Si PD_post > 15% (ej.) → no step-down

---

## 3. ESQUEMA JSON I/O

### 3.1 Input Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "PricingEngineInput",
  "type": "object",
  "required": ["product", "credit_base", "physical_risk"],
  "properties": {
    "product": {
      "type": "object",
      "properties": {
        "product_type": { "type": "string", "enum": ["SLL", "Green Loan", "Transition Loan", "Capex Loan", "Project Finance", "RCF_SPT", "Factoring Sustainable", "Confirming Sustainable"] },
        "tenor_years": { "type": "number" },
        "amount_millions": { "type": "number" },
        "currency": { "type": "string", "default": "EUR" },
        "collateral_type": { "type": "string" },
        "amortization": { "type": "string" },
        "seniority": { "type": "string" },
        "sector": { "type": "string" },
        "geography": { "type": "string" }
      }
    },
    "credit_base": {
      "type": "object",
      "properties": {
        "pd_base_bps": { "type": "number" },
        "lgd_base": { "type": "number" },
        "ead_millions": { "type": "number" },
        "rating": { "type": "string" },
        "dscr": { "type": "number" },
        "icr": { "type": "number" },
        "volatility_proxy": { "type": "number" },
        "baseline_spread_bps": { "type": "number" },
        "funding_spread_bps": { "type": "number" }
      }
    },
    "physical_risk": {
      "type": "object",
      "properties": {
        "hazards": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "hazard_id": { "type": "string" },
              "severity": { "type": "string", "enum": ["Low", "Medium", "High"] },
              "probability": { "type": "number" },
              "aal_pre_millions": { "type": "number" },
              "channel_ops_pct": { "type": "number" },
              "channel_supply_chain_pct": { "type": "number" },
              "channel_demand_pct": { "type": "number" },
              "horizon_years": { "type": "number" }
            }
          }
        },
        "hazard_pd_overlay_mapping": {
          "type": "object",
          "additionalProperties": { "type": "number" }
        }
      }
    },
    "adaptation_plan": {
      "type": "object",
      "properties": {
        "measures": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "measure_id": { "type": "string" },
              "capex_millions": { "type": "number" },
              "timeline_months": { "type": "number" },
              "effectiveness_per_hazard": { "type": "object" },
              "expected_aal_reduction_pct": { "type": "number" },
              "opex_impact_pct": { "type": "number" },
              "dependencies": { "type": "array" }
            }
          }
        },
        "bancability_score": { "type": "number", "minimum": 0, "maximum": 100 },
        "residual_risk_post": {
          "type": "object",
          "additionalProperties": {
            "type": "object",
            "properties": {
              "aal_post_millions": { "type": "number" },
              "confidence_lower": { "type": "number" },
              "confidence_upper": { "type": "number" }
            }
          }
        },
        "implementation_risk": { "type": "number", "minimum": 0, "maximum": 1 }
      }
    },
    "internal_rules": {
      "type": "object",
      "properties": {
        "spread_floor_bps": { "type": "number" },
        "spread_ceiling_bps": { "type": "number" },
        "step_down_cap_bps": { "type": "number" },
        "step_up_bps": { "type": "number" },
        "overlay_cap_bps": { "type": "number" },
        "adaptation_credit_cap_bps": { "type": "number" },
        "pd_red_threshold": { "type": "number" }
      }
    }
  }
}
```

### 3.2 Output Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "PricingEngineOutput",
  "type": "object",
  "properties": {
    "pricing_recommendation": {
      "type": "object",
      "properties": {
        "spread_recommended_bps": { "type": "number" },
        "spread_final_bps": { "type": "number" },
        "step_down_bps": { "type": "number" },
        "step_up_bps": { "type": "number" },
        "spt_triggers": { "type": "array" },
        "decomposition": {
          "funding_bps": { "type": "number" },
          "base_margin_bps": { "type": "number" },
          "credit_risk_premium_bps": { "type": "number" },
          "climate_addon_bps": { "type": "number" },
          "adaptation_credit_bps": { "type": "number" }
        }
      }
    },
    "credit_metrics": {
      "type": "object",
      "properties": {
        "pd_pre_bps": { "type": "number" },
        "pd_post_bps": { "type": "number" },
        "lgd_pre": { "type": "number" },
        "lgd_post": { "type": "number" },
        "el_pre_millions": { "type": "number" },
        "el_post_millions": { "type": "number" },
        "rwa_impact_pct": { "type": "number" }
      }
    },
    "structure": {
      "type": "object",
      "properties": {
        "covenants": { "type": "array", "items": { "type": "string" } },
        "spt_kpis": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "kpi_id": { "type": "string" },
              "target_by_year": { "type": "object" },
              "measurement_formula": { "type": "string" }
            }
          }
        }
      }
    },
    "audit_explanation": {
      "type": "object",
      "properties": {
        "bullets": { "type": "array", "items": { "type": "string" } },
        "traceability": { "type": "array" },
        "data_quality": { "type": "string" },
        "confidence_level": { "type": "string" }
      }
    },
    "compensation_policy_applied": {
      "type": "object",
      "properties": {
        "overlay_pre_bps": { "type": "number" },
        "overlay_post_bps": { "type": "number" },
        "adaptation_credit_applied_bps": { "type": "number" },
        "capped_reason": { "type": "string" }
      }
    }
  }
}
```

---

## 4. PSEUDOCÓDIGO

### 4.1 Config Tables (paramétrico)

```python
# hazard_mapping_config
HAZARD_ALPHA = {"drought": 0.8, "flood": 0.7, "heat_stress": 0.6, "wildfire": 0.9}
SEVERITY_WEIGHT = {"Low": 0.5, "Medium": 1.0, "High": 1.5}
HORIZON_FACTOR = {5: 0.8, 10: 1.0, 15: 1.1, 25: 1.2}

# pricing_limits
SPREAD_FLOOR_BPS = 50
SPREAD_CEILING_BPS = 500
STEP_DOWN_CAP_BPS = 25
ADAPTATION_CREDIT_CAP_BPS = 20
BETA_BANCABILITY = 0.25  # max bps per 100 bancability
PD_RED_THRESHOLD = 1500  # 15%
```

### 4.2 Core Functions

```python
def compute_pd_overlay_pre(hazards, ead, config):
    """Overlay PRE-adaptación. Sin doble contabilización."""
    total_overlay_bps = 0
    for h in hazards:
        aal_share = h.aal_pre_millions / ead  # ratio
        alpha = config.HAZARD_ALPHA.get(h.hazard_id, 0.7)
        sev = config.SEVERITY_WEIGHT.get(h.severity, 1.0)
        horizon = config.HORIZON_FACTOR.get(h.horizon_years, 1.0)
        delta_pd = alpha * aal_share * 10000 * sev * horizon  # bps
        total_overlay_bps += delta_pd
    return total_overlay_bps

def compute_pd_overlay_post(hazards, adaptation_plan, overlay_pre_bps, config):
    """Overlay POST-adaptación con effectiveness y implementation risk."""
    rho_impl = adaptation_plan.implementation_risk
    overlay_post = 0
    for h in hazards:
        eff = adaptation_plan.effectiveness_per_hazard.get(h.hazard_id, 0)
        residual = adaptation_plan.residual_risk_post.get(h.hazard_id, {}).get("aal_post_millions", h.aal_pre_millions) / h.aal_pre_millions if h.aal_pre_millions > 0 else 1
        share = overlay_pre_bps / len(hazards)  # simplificado: reparto proporcional
        delta_post = share * (1 - eff) * (1 - rho_impl) + residual * share * 0.2  # residual conservador
        overlay_post += delta_post
    return overlay_post

def compute_adaptation_credit(bancability, overlay_pre_bps, config):
    """Crédito por bancabilidad. Con cap para no sobre-compensar."""
    raw_credit = config.BETA_BANCABILITY * (bancability / 100) * overlay_pre_bps
    capped = min(raw_credit, config.ADAPTATION_CREDIT_CAP_BPS)
    capped = min(capped, overlay_pre_bps * 0.5)  # nunca más del 50% del overlay
    return capped

def pricing_aggregator(product, credit_base, overlay_post_bps, adaptation_credit_bps, rho_impl, config):
    """Agrega pricing con floors/ceilings."""
    base = credit_base.baseline_spread_bps
    climate_addon = overlay_post_bps * 0.1  # 10 bps per 100 bps overlay (ejemplo)
    impl_penalty = rho_impl * 5  # 5 bps max si rho=1
    spread = base + climate_addon - adaptation_credit_bps + impl_penalty
    spread = max(config.SPREAD_FLOOR_BPS, min(spread, config.SPREAD_CEILING_BPS))
    return spread

def run_pricing_engine(input):
    product = input.product
    credit = input.credit_base
    phys = input.physical_risk
    adapt = input.adaptation_plan
    rules = input.internal_rules or default_rules

    overlay_pre = compute_pd_overlay_pre(phys.hazards, credit.ead_millions, rules)
    overlay_post = compute_pd_overlay_post(phys.hazards, adapt, overlay_pre, rules)
    adapt_credit = compute_adaptation_credit(adapt.bancability_score, overlay_pre, rules)

    pd_pre = credit.pd_base_bps + overlay_pre
    pd_post = credit.pd_base_bps + overlay_post

    spread = pricing_aggregator(product, credit, overlay_post, adapt_credit, adapt.implementation_risk, rules)

    step_down = 0
    if adapt.bancability_score >= 70 and overlay_post < overlay_pre * 0.5:
        step_down = min(adapt_credit * 0.5, rules.step_down_cap_bps)

    return build_output(spread, step_down, pd_pre, pd_post, overlay_pre, overlay_post, adapt_credit, ...)
```

---

## 5. EJEMPLOS NUMÉRICOS

### Escenario 1: Overlay malo + plan excelente (COMPENSA)

| Input | Valor |
|-------|-------|
| PD_base | 200 bps |
| EAD | 20 M€ |
| Hazard: Drought | AAL_pre=1.2 M€, severity=High |
| Overlay_pre | ~320 bps (estimado) |
| Bancability | 85 |
| Effectiveness | 0.75 |
| Implementation risk | 0.1 |

**Cálculo:**
- overlay_post ≈ 320 * 0.25 * 0.9 ≈ 72 bps
- adapt_credit = min(0.25*0.85*320, 20) = 20 bps (cap)
- spread_pre ≈ 200 + 32 - 0 = 232 (si no hubiera adaptación)
- spread_post ≈ 200 + 7.2 - 20 + 0.5 ≈ 188 bps
- step_down ≈ 10 bps (elegible)

**Output:** spread_recommended=188 bps, step_down=10 bps, compensación SÍ.

---

### Escenario 2: Overlay malo + plan malo (NO COMPENSA)

| Input | Valor |
|-------|-------|
| PD_base | 200 bps |
| Overlay_pre | 320 bps |
| Bancability | 35 |
| Effectiveness | 0.2 |
| Implementation risk | 0.5 |

**Cálculo:**
- overlay_post ≈ 320 * 0.8 * 0.5 ≈ 128 bps (alto residual)
- adapt_credit = min(0.25*0.35*320, 20) = min(28, 20) = 20, pero B<50 → policy: reducir crédito → 5 bps (mínimo)
- spread ≈ 200 + 12.8 - 5 + 2.5 ≈ 210 bps
- step_down = 0 (no elegible, B<70)

**Output:** spread_recommended=210 bps, step_down=0 bps, compensación NO.

---

### Escenario 3: Overlay medio + plan medio (COMPENSA PARCIAL)

| Input | Valor |
|-------|-------|
| PD_base | 150 bps |
| Overlay_pre | 120 bps |
| Bancability | 55 |
| Effectiveness | 0.5 |
| Implementation risk | 0.25 |

**Cálculo:**
- overlay_post ≈ 120 * 0.5 * 0.75 ≈ 45 bps
- adapt_credit = min(0.25*0.55*120, 20) = 16.5 bps
- spread ≈ 150 + 4.5 - 16.5 + 1.25 ≈ 139 bps
- step_down ≈ 5 bps (parcial, B<70 pero overlay reducido)

**Output:** spread_recommended=139 bps, step_down=5 bps, compensación PARCIAL.

---

## 6. TESTS Y CASOS LÍMITE

### Unit Tests

```python
def test_overlay_pre_no_double_count():
    hazards = [{"hazard_id": "drought", "aal_pre_millions": 1, ...}]
    ead = 10
    r = compute_pd_overlay_pre(hazards, ead, config)
    assert r > 0
    hazards_double = hazards + hazards  # mismo hazard 2x
    r2 = compute_pd_overlay_pre(hazards_double, ead, config)
    assert r2 == r * 2  # suma lineal, no cuadrática

def test_adaptation_credit_cap():
    credit = compute_adaptation_credit(100, 500, config)
    assert credit <= config.ADAPTATION_CREDIT_CAP_BPS
    assert credit <= 250  # 50% de overlay

def test_spread_floor():
    spread = pricing_aggregator(..., overlay_post=0, adaptation_credit=100, ...)
    assert spread >= config.SPREAD_FLOOR_BPS

def test_no_step_down_if_pd_high():
    pd_post = 2000  # 20%
    step_down = compute_step_down(adapt_credit=20, pd_post=pd_post, rules)
    assert step_down == 0

def test_implementation_risk_penalty():
    s1 = pricing_aggregator(..., rho_impl=0, ...)
    s2 = pricing_aggregator(..., rho_impl=0.5, ...)
    assert s2 > s1
```

### Casos límite

| Caso | Input | Comportamiento esperado |
|------|-------|-------------------------|
| AAL=0 | hazard con AAL_pre=0 | overlay_pre[h]=0 |
| Sin adaptation_plan | adaptation_plan=null | overlay_post=overlay_pre, adapt_credit=0 |
| Bancability=0 | B=0 | adapt_credit=0 |
| Múltiples hazards | 3 hazards | overlay = suma (no máx) |
| PD_base muy alto | 5000 bps | spread=ceiling, no step-down |
| Overlay > cap | overlay_pre=1000 | climate_addon truncado a cap |

---

## SUPUESTOS RAZONABLES

1. **α_hazard:** calibrado empíricamente; valores iniciales por tipo de hazard.
2. **climate_addon:** 10 bps por cada 100 bps de overlay residual (simplificación).
3. **implementation_risk:** escala 0–1; penalización lineal hasta 5 bps.
4. **RWA:** proxy vía PD/LGD si no hay modelo IRB completo.
5. **Step-down eligibility:** B≥70 y overlay_post < 50% overlay_pre.
6. **Moneda:** EUR por defecto; curvas por divisa en config.
