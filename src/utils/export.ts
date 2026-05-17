import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import { autoTable } from 'jspdf-autotable';

type CellValue = string | number | null | undefined;
type Row = Record<string, CellValue>;

function applyColumnWidths(ws: XLSX.WorkSheet, rows: Row[]) {
  if (rows.length === 0) return;
  const keys = Object.keys(rows[0]);
  ws['!cols'] = keys.map(key => ({
    wch: Math.max(key.length, ...rows.map(r => String(r[key] ?? '').length)) + 2,
  }));
}

export function downloadXLSX(
  filename: string,
  sheets: Array<{ name: string; rows: Row[] }>,
) {
  const wb = XLSX.utils.book_new();
  for (const { name, rows } of sheets) {
    const ws = XLSX.utils.json_to_sheet(rows);
    applyColumnWidths(ws, rows);
    XLSX.utils.book_append_sheet(wb, ws, name);
  }
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export interface PDFSection {
  title: string;
  head: string[][];
  body: string[][];
}

export function downloadPDF(
  filename: string,
  reportTitle: string,
  periodLabel: string,
  sections: PDFSection[],
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;

  // Brand header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(139, 76, 0);
  doc.text('FloatView', 14, 16);

  doc.setFontSize(14);
  doc.setTextColor(30, 27, 24);
  doc.text(reportTitle, 14, 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(`Period: ${periodLabel}`, 14, 32);
  doc.text(`Generated: ${new Date().toLocaleString('en-KE')}`, 14, 38);

  // Divider line
  doc.setDrawColor(139, 76, 0);
  doc.setLineWidth(0.5);
  doc.line(14, 42, pageWidth - 14, 42);

  let currentY = 48;

  for (const section of sections) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 27, 24);
    doc.text(section.title, 14, currentY);
    currentY += 4;

    autoTable(doc, {
      head: section.head,
      body: section.body,
      startY: currentY,
      styles: { fontSize: 9, cellPadding: 3, font: 'helvetica' },
      headStyles: {
        fillColor: [139, 76, 0],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: { fillColor: [249, 245, 240] },
      margin: { left: 14, right: 14 },
    });

    currentY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  }

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('FloatView — Confidential', 14, pageHeight - 8);
    doc.text(`Page ${i} of ${pages}`, pageWidth - 14, pageHeight - 8, { align: 'right' });
  }

  doc.save(`${filename}.pdf`);
}
