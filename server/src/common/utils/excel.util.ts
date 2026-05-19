import { Response } from 'express';
import * as ExcelJS from 'exceljs';

export interface ExcelColumn {
  header: string;
  key: string;
  width: number;
  isCurrency?: boolean;
  isUsd?: boolean;
  isDate?: boolean;
}

/**
 * Generates an Excel workbook and streams it directly to the client response.
 */
export async function streamExcelSheet(
  res: Response,
  sheetName: string,
  columns: ExcelColumn[],
  data: any[],
): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);

  // Set columns
  worksheet.columns = columns.map((col) => ({
    header: col.header,
    key: col.key,
    width: col.width,
  }));

  // Add rows
  data.forEach((item) => {
    worksheet.addRow(item);
  });

  // Format Header
  const headerRow = worksheet.getRow(1);
  headerRow.height = 28;
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11, name: 'Segoe UI' };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4F46E5' }, // Premium Indigo Color (#4F46E5)
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'left' };

  // Format Data Rows
  worksheet.eachRow((row, rowNumber) => {
    row.height = rowNumber === 1 ? 28 : 22;
    row.alignment = { vertical: 'middle', horizontal: 'left' };
    row.font = { name: 'Segoe UI', size: rowNumber === 1 ? 11 : 10 };

    if (rowNumber > 1) {
      // Alternating row background shading
      if (rowNumber % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF9FAFB' }, // Slate-50 (#F9FAFB)
        };
      }

      // Format cells based on column options
      columns.forEach((col, colIdx) => {
        const cell = row.getCell(colIdx + 1);

        // Thin borders for clean grids
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        };

        if (col.isCurrency) {
          // Align numbers to the right and apply currency mask
          cell.numFmt = '#,##0.00" ₺"';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (col.isUsd) {
          cell.numFmt = '"$"#,##0.00';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (col.isDate) {
          cell.numFmt = 'dd.mm.yyyy hh:mm';
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        }
      });
    }
  });

  // Write directly to express response stream
  await workbook.xlsx.write(res);
  res.end();
}
