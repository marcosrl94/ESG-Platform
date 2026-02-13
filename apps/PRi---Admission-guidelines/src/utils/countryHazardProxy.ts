import type { Client, ClientHazardWeight, ClientRiskAssessment } from '../domain/types';
import { RiskLane } from '../domain/types';
import type { Operation } from '../domain/types';

const SEVERITY_TO_SCORE: Record<string, number> = { Low: 25, Medium: 50, High: 85 };

/** Hazard IDs usados en proxy país */
export const PROXY_HAZARD_IDS = ['flood', 'coastal', 'heat', 'drought', 'wildfire'] as const;
export type ProxyHazardId = (typeof PROXY_HAZARD_IDS)[number];

export const PROXY_HAZARD_LABELS: Record<ProxyHazardId, string> = {
  flood: 'Flood',
  coastal: 'Coastal Flood',
  heat: 'Heat Stress',
  drought: 'Drought',
  wildfire: 'Wildfire',
};

/** Score 0-100 por país y hazard. Proxy basado en perfil climático típico. */
export const COUNTRY_HAZARD_SCORES: Record<string, Partial<Record<ProxyHazardId, number>>> = {
  Spain: { flood: 35, coastal: 45, heat: 70, drought: 85, wildfire: 75 },
  Portugal: { flood: 40, coastal: 50, heat: 65, drought: 80, wildfire: 70 },
  Germany: { flood: 55, coastal: 35, heat: 40, drought: 30, wildfire: 25 },
  Netherlands: { flood: 75, coastal: 70, heat: 35, drought: 30, wildfire: 20 },
  Poland: { flood: 50, coastal: 25, heat: 35, drought: 40, wildfire: 40 },
  Italy: { flood: 50, coastal: 55, heat: 65, drought: 60, wildfire: 70 },
  'United States': { flood: 55, coastal: 50, heat: 60, drought: 55, wildfire: 65 },
  Mexico: { flood: 45, coastal: 40, heat: 70, drought: 80, wildfire: 60 },
  France: { flood: 45, coastal: 45, heat: 55, drought: 50, wildfire: 55 },
  UK: { flood: 60, coastal: 55, heat: 35, drought: 25, wildfire: 30 },
};

/** Regiones con scores ajustados (override del país si existe) */
const REGION_OVERRIDES: Record<string, Partial<Record<ProxyHazardId, number>>> = {
  Andalucía: { flood: 30, coastal: 40, heat: 80, drought: 90, wildfire: 85 },
  Valencia: { flood: 45, coastal: 55, heat: 75, drought: 85, wildfire: 70 },
  'Costa del Sol': { flood: 35, coastal: 60, heat: 75, drought: 75, wildfire: 70 },
  Baleares: { flood: 40, coastal: 70, heat: 70, drought: 65, wildfire: 75 },
  Texas: { flood: 50, coastal: 45, heat: 85, drought: 80, wildfire: 70 },
  California: { flood: 40, coastal: 50, heat: 75, drought: 90, wildfire: 95 },
};

function getScore(country: string, region: string | undefined, hazardId: ProxyHazardId): number {
  const regionKey = region?.trim();
  if (regionKey && REGION_OVERRIDES[regionKey]?.[hazardId] != null) {
    return REGION_OVERRIDES[regionKey][hazardId]!;
  }
  const countryScores = COUNTRY_HAZARD_SCORES[country];
  return countryScores?.[hazardId] ?? 50; // default mid
}

/** Calcula ponderación de hazards para un cliente por su exposición país/región */
export function computeClientHazardWeights(client: Client): ClientHazardWeight[] {
  const weights: ClientHazardWeight[] = [];

  for (const hazardId of PROXY_HAZARD_IDS) {
    const byCountry: ClientHazardWeight['byCountry'] = [];
    let weightedSum = 0;

    for (const exp of client.countryExposure) {
      const score = getScore(exp.country, exp.region, hazardId);
      const pct = exp.exposurePct / 100;
      const contribution = score * pct;
      weightedSum += contribution;
      byCountry.push({
        country: exp.region ? `${exp.country} (${exp.region})` : exp.country,
        score,
        exposurePct: exp.exposurePct,
        contribution,
      });
    }

    weights.push({
      hazardId,
      hazardLabel: PROXY_HAZARD_LABELS[hazardId],
      weightedScore: Math.round(weightedSum),
      byCountry,
      byLocation: undefined,
    });
  }

  return weights;
}

function hazardNameToProxyId(name: string): ProxyHazardId | null {
  const n = name.toLowerCase();
  if (n.includes('flood') && !n.includes('coastal') && !n.includes('sea')) return 'flood';
  if (n.includes('coastal') || n.includes('sea')) return 'coastal';
  if (n.includes('heat') || n.includes('temperature')) return 'heat';
  if (n.includes('drought') || n.includes('water')) return 'drought';
  if (n.includes('wildfire') || n.includes('fire')) return 'wildfire';
  return null;
}

/** Composición bottom-up: agrega riesgo desde operaciones evaluadas por localización */
export function computeClientRiskFromOperations(
  clientName: string,
  operations: Operation[]
): ClientRiskAssessment | null {
  const evaluated = operations.filter(
    (op) => op.clientName === clientName && op.status === 'Evaluated' && op.analysis
  );
  if (evaluated.length === 0) return null;

  const totalEad = evaluated.reduce((s, o) => s + o.amount, 0);
  const hazardScores = new Map<ProxyHazardId, { weighted: number; byLocation: ClientHazardWeight['byLocation'] }>();

  for (const h of PROXY_HAZARD_IDS) {
    hazardScores.set(h, { weighted: 0, byLocation: [] });
  }

  let worstLane: RiskLane = RiskLane.GREEN;

  for (const op of evaluated) {
    const analysis = op.analysis!;
    const lane = analysis.riskLane;
    if (lane === RiskLane.RED) worstLane = RiskLane.RED;
    else if (lane === RiskLane.ORANGE && worstLane !== RiskLane.RED) worstLane = RiskLane.ORANGE;

    const hazards = analysis.hazards.filter((h) => h.status === 'In-Scope');
    const share = hazards.length > 0 ? 1 / hazards.length : 0;
    const eadShare = op.amount / totalEad;

    for (const h of hazards) {
      const hid = hazardNameToProxyId(h.name);
      if (!hid) continue;
      const entry = hazardScores.get(hid)!;
      const score = SEVERITY_TO_SCORE[h.severity] ?? 50;
      const contribution = score * eadShare;
      entry.weighted += contribution;
      entry.byLocation!.push({
        location: op.location,
        assetName: op.assetName,
        ead: op.amount,
        severityScore: score,
        contribution,
      });
    }
  }

  const hazardWeights: ClientHazardWeight[] = PROXY_HAZARD_IDS.map((hid) => {
    const e = hazardScores.get(hid)!;
    return {
      hazardId: hid,
      hazardLabel: PROXY_HAZARD_LABELS[hid],
      weightedScore: Math.round(e.weighted),
      byCountry: [],
      byLocation: e.byLocation!.length > 0 ? e.byLocation : undefined,
    };
  });

  const overallScore = hazardWeights.reduce((s, h) => s + h.weightedScore, 0) / hazardWeights.length;

  return {
    clientId: `client-${clientName.replace(/\s+/g, '-')}`,
    clientName,
    hazardWeights,
    syntheticRiskLane: worstLane,
    overallScore: Math.round(overallScore),
    source: 'bottom-up',
    compositionDetails: {
      locations: evaluated.map((op) => ({
        location: op.location,
        assetName: op.assetName,
        ead: op.amount,
        riskLane: op.analysis!.riskLane,
      })),
      evaluatedEad: totalEad,
      totalEad,
      coveragePct: 100,
    },
  };
}

/** Calcula assessment completo del cliente (solo proxy) */
export function computeClientRiskAssessmentProxy(client: Client): ClientRiskAssessment {
  const hazardWeights = computeClientHazardWeights(client);
  const overallScore = hazardWeights.reduce((s, h) => s + h.weightedScore, 0) / hazardWeights.length;

  let syntheticRiskLane: RiskLane;
  if (overallScore >= 70) syntheticRiskLane = RiskLane.RED;
  else if (overallScore >= 45) syntheticRiskLane = RiskLane.ORANGE;
  else syntheticRiskLane = RiskLane.GREEN;

  return {
    clientId: client.id,
    clientName: client.clientName,
    hazardWeights,
    syntheticRiskLane,
    overallScore: Math.round(overallScore),
    source: 'proxy',
  };
}

/** Calcula assessment: bottom-up si hay ops evaluadas, sino proxy. Híbrido si cobertura parcial. */
export function computeClientRiskAssessment(
  client: Client,
  operations?: Operation[]
): ClientRiskAssessment {
  if (operations && operations.length > 0) {
    const bottomUp = computeClientRiskFromOperations(client.clientName, operations);
    if (bottomUp) {
      const evaluatedEad = bottomUp.compositionDetails!.evaluatedEad;
      const totalKnownEad = client.totalExposure > 0 ? client.totalExposure : evaluatedEad;
      const coveragePct = totalKnownEad > 0 ? (evaluatedEad / totalKnownEad) * 100 : 100;
      if (coveragePct < 99 && coveragePct > 0 && client.countryExposure?.length > 0) {
        const proxyAssessment = computeClientRiskAssessmentProxy(client);
        const unevalEad = totalKnownEad - evaluatedEad;
        const blendedScore = (bottomUp.overallScore * evaluatedEad + proxyAssessment.overallScore * unevalEad) / totalKnownEad;
        const blendedLane = blendedScore >= 70 ? RiskLane.RED : blendedScore >= 45 ? RiskLane.ORANGE : RiskLane.GREEN;
        return {
          ...bottomUp,
          overallScore: Math.round(blendedScore),
          syntheticRiskLane: blendedLane,
          source: 'hybrid',
          compositionDetails: {
            ...bottomUp.compositionDetails!,
            totalEad: totalKnownEad,
            coveragePct,
          },
        };
      }
      if (coveragePct < 100 && totalKnownEad > evaluatedEad) {
        bottomUp.compositionDetails = {
          ...bottomUp.compositionDetails!,
          totalEad: totalKnownEad,
          coveragePct,
        };
      }
      return bottomUp;
    }
  }
  return computeClientRiskAssessmentProxy(client);
}
