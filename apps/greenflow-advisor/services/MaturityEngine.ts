import { CaseInput, MaterialityAssessment, QuestionnaireItem, MaturityGap, RecommendationType } from '../types';
import { MATERIAL_TOPICS, SECTOR_MATERIALITY, QUESTION_REPOSITORY } from '../data/materiality';
import { BBVA_STANDARDS } from '../data/bbva_standards';

export class MaturityEngine {

    // Step 1: Generate Materiality Matrix based on Sector
    // Now calculates "level" based on double materiality coordinates
    public generateMateriality(sector: string): MaterialityAssessment[] {
        const mapping = SECTOR_MATERIALITY[sector] || [
            { topic: 'E1', impact: 4, financial: 4 },
            { topic: 'G1', impact: 4, financial: 3 },
            { topic: 'S1', impact: 3, financial: 3 }
        ];

        return mapping.map(m => {
            const topic = MATERIAL_TOPICS[m.topic];
            // Logic: If either Impact or Financial is 5 -> Critical. If both >= 3 -> High. Else Medium.
            let level: 'Critical' | 'High' | 'Medium' | 'Low' = 'Medium';
            if (m.impact === 5 || m.financial === 5) level = 'Critical';
            else if (m.impact >= 4 && m.financial >= 3) level = 'High';
            else if (m.financial <= 2 && m.impact <= 2) level = 'Low';

            return {
                topicId: m.topic,
                impactScore: m.impact,
                financialScore: m.financial,
                level: level,
                reasoning: `Identified as ${level} priority for ${sector}. Impact: ${m.impact}/5, Financial Risk: ${m.financial}/5.`
            };
        });
    }

    // Step 2: Build Dynamic Questionnaire
    public generateQuestionnaire(materiality: MaterialityAssessment[], sector: string): QuestionnaireItem[] {
        // 1. Filter questions linked to material topics
        let relevantQuestions = QUESTION_REPOSITORY.filter(q => 
            materiality.some(m => m.topicId === q.topicId)
        );

        // 2. Sort by Materiality Level (Critical questions first)
        relevantQuestions.sort((a, b) => {
            const matA = materiality.find(m => m.topicId === a.topicId)?.level === 'Critical' ? 2 : 1;
            const matB = materiality.find(m => m.topicId === b.topicId)?.level === 'Critical' ? 2 : 1;
            return matB - matA;
        });

        // If generic sector, ensure at least E1 questions are present
        if (relevantQuestions.length === 0) {
            relevantQuestions = QUESTION_REPOSITORY.filter(q => q.topicId === 'E1');
        }

        return relevantQuestions;
    }

    // Step 3: Calculate Results
    public calculateAnalysis(
        answers: Record<string, number>, 
        questionnaire: QuestionnaireItem[],
        input: CaseInput
    ): { score: number; gaps: MaturityGap[]; channeling: string; purposes: string[] } {
        
        let totalScore = 0;
        let maxScore = 0;
        const gaps: MaturityGap[] = [];
        const purposes = new Set<string>();

        // Validar que hay respuestas
        if (!answers || Object.keys(answers).length === 0) {
            return {
                score: 0,
                gaps: [],
                channeling: 'No evaluado',
                purposes: []
            };
        }

        questionnaire.forEach(q => {
            const score = answers[q.id] || 0;
            const weightedScore = score * (q.weight / 100); // Aplicar peso de la pregunta
            totalScore += weightedScore;
            maxScore += q.weight; // Max score es el peso total

            const selectedOption = q.options.find(o => o.score === score);
            
            // Gap Identification Logic mejorada
            if (selectedOption?.gapTrigger) {
                // Si el score es bajo (< 50) en un tema Critical/High -> Critical Gap
                const materiality = input.esgProfile.materialityMatrix?.find(m => m.topicId === q.topicId);
                const isCriticalTopic = materiality?.level === 'Critical';
                const isHighTopic = materiality?.level === 'High';
                
                let severity: 'Critical' | 'Major' | 'Minor' = 'Minor';
                if (score < 40 && isCriticalTopic) {
                    severity = 'Critical';
                } else if (score < 50 && (isCriticalTopic || isHighTopic)) {
                    severity = 'Major';
                } else if (score < 60) {
                    severity = 'Minor';
                }
                
                const gap: MaturityGap = {
                    topicId: q.topicId,
                    gapDescription: selectedOption.gapTrigger.description,
                    severity,
                    suggestedPurposeCode: selectedOption.gapTrigger.linkedStandardId || '',
                    suggestedProductType: score < 50 ? 'SLL' : 'UoP' 
                };
                gaps.push(gap);

                if (gap.suggestedPurposeCode) {
                    const std = BBVA_STANDARDS.find(s => s.id === gap.suggestedPurposeCode);
                    if (std) purposes.add(`${std.activity} (${std.bbvaLabel})`);
                }
            }
        });

        const normalizedScore = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

        // Channeling Logic mejorada según documento BBVA
        let channeling = '';
        if (input.clientType === 'Retail') {
            channeling = "Préstamo Estándar / Hipoteca";
        } else if (input.clientType === 'SME') {
            if (input.amount < 5) {
                channeling = "Préstamo Bilateral (Estandarizado)";
            } else {
                channeling = normalizedScore > 60 ? "Préstamo Verde (Bilateral)" : "SLL (Bilateral)";
            }
        } else {
            // Corporate
            if (input.amount > 500) {
                channeling = normalizedScore > 70 
                    ? "Bono Verde (Emisión Pública)" 
                    : "Bono Vinculado a la Sostenibilidad (Emisión Pública)";
            } else if (input.amount > 100) {
                channeling = normalizedScore > 60 
                    ? "Préstamo Verde (Sindicado)" 
                    : "SLL (Sindicado)";
            } else if (input.amount > 50) {
                channeling = normalizedScore > 60 
                    ? "Préstamo Verde (Club Deal)" 
                    : "SLL (Club Deal)";
            } else {
                channeling = normalizedScore > 60 
                    ? "Préstamo Verde (Bilateral)" 
                    : "SLL (Bilateral)";
            }
        }

        return {
            score: normalizedScore,
            gaps,
            channeling,
            purposes: Array.from(purposes)
        };
    }
}

export const maturityEngine = new MaturityEngine();
