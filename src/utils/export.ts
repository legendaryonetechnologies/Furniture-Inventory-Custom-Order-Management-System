import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { BRAND } from '@/config/brand';

export function exportTablePDF(options: {
  title: string;
  subtitle?: string;
  headers: string[];
  rows: (string | number)[][];
  filename: string;
  landscape?: boolean;
}) {
  const doc = new jsPDF({
    orientation: options.landscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  doc.setFillColor(41, 51, 45);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(BRAND.shortName, 14, 10);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(options.title, 14, 16);

  doc.setTextColor(220, 202, 179);
  doc.setFontSize(8);
  doc.text(BRAND.demoBanner, doc.internal.pageSize.getWidth() - 14, 10, { align: 'right' });
  doc.text(new Date().toLocaleDateString('en-IN'), doc.internal.pageSize.getWidth() - 14, 16, { align: 'right' });

  if (options.subtitle) {
    doc.setTextColor(96, 106, 97);
    doc.setFontSize(9);
    doc.text(options.subtitle, 14, 29);
  }

  autoTable(doc, {
    startY: options.subtitle ? 33 : 28,
    head: [options.headers],
    body: options.rows,
    styles: { fontSize: 8, cellPadding: 2.5, textColor: [38, 45, 40] },
    headStyles: { fillColor: [70, 86, 66], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [246, 245, 241] },
    margin: { left: 14, right: 14 },
  });

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(113, 121, 112);
    const h = doc.internal.pageSize.getHeight();
    const w = doc.internal.pageSize.getWidth();
    doc.text(`Powered by ${BRAND.developer} (${BRAND.websiteUrl}) • ${BRAND.demoBanner}`, 14, h - 8);
    doc.text(`Page ${i} of ${pageCount}`, w - 14, h - 8, { align: 'right' });
  }

  doc.save(options.filename.endsWith('.pdf') ? options.filename : `${options.filename}.pdf`);
}

export async function exportTableExcel(options: {
  title: string;
  sheetName?: string;
  headers: string[];
  rows: (string | number)[][];
  filename: string;
}) {
  const wb = new ExcelJS.Workbook();
  wb.creator = `${BRAND.shortName} by ${BRAND.developer}`;
  const ws = wb.addWorksheet(options.sheetName ?? 'Report');

  ws.addRow([`${BRAND.shortName} — ${options.title}`]).font = { bold: true, size: 13 };
  ws.addRow([`${BRAND.demoBanner} | Generated: ${new Date().toLocaleString('en-IN')}`]).font = { italic: true, size: 9 };
  ws.addRow([]);

  const headerRow = ws.addRow(options.headers);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF465642' } };
  });

  for (const r of options.rows) {
    const safeRow = r.map((v) => {
      if (typeof v === 'string' && /^[=+\-@\t\r]/.test(v)) return `'${v}`;
      return v;
    });
    ws.addRow(safeRow);
  }

  ws.columns.forEach((col) => {
    col.width = 18;
  });

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = options.filename.endsWith('.xlsx') ? options.filename : `${options.filename}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}
