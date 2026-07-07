import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import { EventsReportData } from '../interfaces/report-data.interface';
import { CYRILLIC_FONT_BOLD, CYRILLIC_FONT_REGULAR } from './fonts.util';

export function buildEventsReportPdf(data: EventsReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.registerFont('body', CYRILLIC_FONT_REGULAR);
    doc.registerFont('heading', CYRILLIC_FONT_BOLD);
    doc.font('body');

    doc.font('heading').fontSize(18).text('Звіт по заходах молодіжного центру', { align: 'center' });
    doc.moveDown();

    doc.font('body').fontSize(12).text(`Загальна кількість заходів: ${data.totalEvents}`);
    doc.moveDown(0.5);

    doc.font('heading').fontSize(14).text('За статусом:');
    doc.font('body');
    Object.entries(data.byStatus).forEach(([status, count]) => {
      doc.fontSize(11).text(`  ${status}: ${count}`);
    });
    doc.moveDown(0.5);

    doc.font('heading').fontSize(14).text('Відвідуваність:');
    doc.font('body').fontSize(11).text(`  Усього реєстрацій: ${data.attendance.totalRegistrations}`);
    doc.fontSize(11).text(`  Відвідали: ${data.attendance.totalAttended}`);
    doc
      .fontSize(11)
      .text(`  Рівень відвідуваності: ${(data.attendance.attendanceRate * 100).toFixed(1)}%`);
    doc.moveDown(0.5);

    doc.font('heading').fontSize(14).text('Найпопулярніші заходи:');
    doc.font('body');
    if (data.popularEvents.length === 0) {
      doc.fontSize(11).text('  Немає даних');
    } else {
      data.popularEvents.forEach((event) => {
        doc.fontSize(11).text(`  ${event.title} — ${event.registrationsCount} реєстрацій`);
      });
    }

    doc.end();
  });
}

export async function buildEventsReportXlsx(data: EventsReportData): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();

  const summarySheet = workbook.addWorksheet('Загальна інформація');
  summarySheet.addRow(['Загальна кількість заходів', data.totalEvents]);
  summarySheet.addRow([]);
  summarySheet.addRow(['Статус', 'Кількість']);
  Object.entries(data.byStatus).forEach(([status, count]) => summarySheet.addRow([status, count]));
  summarySheet.addRow([]);
  summarySheet.addRow(['Усього реєстрацій', data.attendance.totalRegistrations]);
  summarySheet.addRow(['Відвідали', data.attendance.totalAttended]);
  summarySheet.addRow(['Рівень відвідуваності, %', (data.attendance.attendanceRate * 100).toFixed(1)]);

  const popularSheet = workbook.addWorksheet('Популярні заходи');
  popularSheet.addRow(['Назва заходу', 'Кількість реєстрацій']);
  data.popularEvents.forEach((event) => popularSheet.addRow([event.title, event.registrationsCount]));

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
