/**
 * Mapeo de casos a compañías
 * Helper para vincular casos con compañías
 */

export const CASE_TO_COMPANY_MAP: Record<string, string> = {
    'CS-2024-001': 'COMP-001', // SolarGen SA
    'CS-2024-002': 'COMP-002', // GreenBuild Properties
    'CS-2024-003': 'COMP-003', // AgroEco México
    'CS-2024-004': 'COMP-004', // TechFlow Solutions
    'CS-2024-005': 'COMP-005', // EcoManufactura Industrial
    'CS-2024-006': 'COMP-006', // Transporte Verde Colombia
    'CS-2024-007': 'COMP-007', // Retail Sostenible
    'CS-2024-008': 'COMP-008', // Minería Responsable México
    'CS-2024-009': 'COMP-009', // Petróleo Transición
    'CS-2024-010': 'COMP-010', // Agua Sostenible Colombia
};

/**
 * Obtiene el companyId para un caso basado en el nombre del cliente
 */
export function getCompanyIdForCase(clientName: string): string | undefined {
    const nameToId: Record<string, string> = {
        'SolarGen SA': 'COMP-001',
        'GreenBuild Properties SL': 'COMP-002',
        'AgroEco México SA de CV': 'COMP-003',
        'TechFlow Solutions Ltd': 'COMP-004',
        'EcoManufactura Industrial SA': 'COMP-005',
        'Transporte Verde Colombia SAS': 'COMP-006',
        'Retail Sostenible SA': 'COMP-007',
        'Minería Responsable México SA': 'COMP-008',
        'Petróleo Transición SA': 'COMP-009',
        'Agua Sostenible Colombia SAS': 'COMP-010',
    };
    return nameToId[clientName];
}
