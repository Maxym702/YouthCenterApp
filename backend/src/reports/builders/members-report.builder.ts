import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { MembersReportData } from '../interfaces/report-data.interface';
import { CYRILLIC_FONT_BOLD, CYRILLIC_FONT_REGULAR } from './fonts.util';

export function buildMembersReportPdf(data: MembersReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.registerFont('body', CYRILLIC_FONT_REGULAR);
    doc.registerFont('heading', CYRILLIC_FONT_BOLD);
    doc.font('body');

    doc.font('heading').fontSize(18).text('Звіт по членах молодіжного центру', { align: 'center' });
    doc.moveDown();

    doc.font('body').fontSize(12).text(`Загальна кількість членів: ${data.totalMembers}`);
    doc.moveDown(0.5);

    doc.font('heading').fontSize(14).text('За статусом:');
    doc.font('body');
    Object.entries(data.byStatus).forEach(([status, count]) => {
      doc.fontSize(11).text(`  ${status}: ${count}`);
    });
    doc.moveDown(0.5);

    doc.font('heading').fontSize(14).text('За типом членства:');
    doc.font('body');
    Object.entries(data.byType).forEach(([type, count]) => {
      doc.fontSize(11).text(`  ${type}: ${count}`);
    });
    doc.moveDown(0.5);

    doc.font('heading').fontSize(14).text('Динаміка зростання (за місяцями):');
    doc.font('body');
    data.growth.forEach((row) => {
      doc.fontSize(11).text(`  ${row.month}: ${row.count}`);
    });
    doc.moveDown(0.5);

    doc.font('heading').fontSize(14).text('Членство закінчується протягом 30 днів:');
    doc.font('body');
    if (data.expiringSoon.length === 0) {
      doc.fontSize(11).text('  Немає');
    } else {
      data.expiringSoon.forEach((member) => {
        doc
          .fontSize(11)
          .text(`  ${member.fullName} (${member.email}) — до ${member.expiresAt.slice(0, 10)}`);
      });
    }

    doc.end();
  });
}

export async function buildMembersReportXlsx(data: MembersReportData): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();

  const summarySheet = workbook.addWorksheet('Загальна інформація');
  summarySheet.addRow(['Загальна кількість членів', data.totalMembers]);
  summarySheet.addRow([]);
  summarySheet.addRow(['Статус', 'Кількість']);
  Object.entries(data.byStatus).forEach(([status, count]) => summarySheet.addRow([status, count]));
  summarySheet.addRow([]);
  summarySheet.addRow(['Тип членства', 'Кількість']);
  Object.entries(data.byType).forEach(([type, count]) => summarySheet.addRow([type, count]));

  const growthSheet = workbook.addWorksheet('Динаміка зростання');
  growthSheet.addRow(['Місяць', 'Нових членів']);
  data.growth.forEach((row) => growthSheet.addRow([row.month, row.count]));

  const expiringSheet = workbook.addWorksheet('Закінчується членство');
  expiringSheet.addRow(['ПІБ', 'Email', 'Дата закінчення']);
  data.expiringSoon.forEach((member) =>
    expiringSheet.addRow([member.fullName, member.email, member.expiresAt.slice(0, 10)]),
  );

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
