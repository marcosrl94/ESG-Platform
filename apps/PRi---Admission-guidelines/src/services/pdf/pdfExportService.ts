import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import type { RiskAnalysisResult } from '../../domain/types';

/**
 * Export the Commercial Pitch / Term Sheet section to PDF.
 */
export async function exportCommercialPitchToPdf(
  element: HTMLElement,
  analysis: RiskAnalysisResult,
  filename?: string
): Promise<void> {
  const opts = {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
  };

  const canvas = await html2canvas(element, opts);
  const imgData = canvas.toDataURL('image/png', 1.0);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * pageWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  const name = filename ?? `Term-Sheet-${analysis.riskLane.replace(/\s/g, '-')}-${Date.now()}.pdf`;
  pdf.save(name);
}
