import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { RegistrationsService } from './registrations.service';
import { CreateRegistrationDto } from './dto/create-registration.dto';
import { MarkAttendanceDto } from './dto/mark-attendance.dto';
import { QueryRegistrationsDto } from './dto/query-registrations.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../common/decorators/current-user.decorator';

@Controller('registrations')
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Roles(UserRole.admin, UserRole.coordinator)
  @Get()
  findAll(@Query() query: QueryRegistrationsDto) {
    return this.registrationsService.findAll(query);
  }

  @Post()
  create(@Body() dto: CreateRegistrationDto, @CurrentUser() user: AuthenticatedUser) {
    return this.registrationsService.create(dto, user);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async cancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.registrationsService.cancel(id, user);
  }

  @Roles(UserRole.admin, UserRole.coordinator)
  @Patch(':id/attend')
  markAttendance(@Param('id', ParseUUIDPipe) id: string, @Body() dto: MarkAttendanceDto) {
    return this.registrationsService.markAttendance(id, dto);
  }
}
