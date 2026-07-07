import { Controller, Get, Query, StreamableFile } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { ReportsService } from './reports.service';
import { ReportQueryDto } from './dto/report-query.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { buildMembersReportPdf, buildMembersReportXlsx } from './builders/members-report.builder';
import { buildEventsReportPdf, buildEventsReportXlsx } from './builders/events-report.builder';

@Roles(UserRole.admin)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('members')
  async getMembersReport(@Query() query: ReportQueryDto) {
    const data = await this.reportsService.getMembersReport(query);

    if (query.format === 'pdf') {
      const buffer = await buildMembersReportPdf(data);
      return new StreamableFile(buffer, {
        type: 'application/pdf',
        disposition: 'attachment; filename="members-report.pdf"',
      });
    }

    if (query.format === 'xlsx') {
      const buffer = await buildMembersReportXlsx(data);
      return new StreamableFile(buffer, {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        disposition: 'attachment; filename="members-report.xlsx"',
      });
    }

    return data;
  }

  @Get('events')
  async getEventsReport(@Query() query: ReportQueryDto) {
    const data = await this.reportsService.getEventsReport(query);

    if (query.format === 'pdf') {
      const buffer = await buildEventsReportPdf(data);
      return new StreamableFile(buffer, {
        type: 'application/pdf',
        disposition: 'attachment; filename="events-report.pdf"',
      });
    }

    if (query.format === 'xlsx') {
      const buffer = await buildEventsReportXlsx(data);
      return new StreamableFile(buffer, {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        disposition: 'attachment; filename="events-report.xlsx"',
      });
    }

    return data;
  }
}
