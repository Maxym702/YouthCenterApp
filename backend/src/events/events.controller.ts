import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { UpdateEventStatusDto } from './dto/update-event-status.dto';
import { QueryEventsDto } from './dto/query-events.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  findAll(@Query() query: QueryEventsDto) {
    return this.eventsService.findAll(query);
  }

  @Public()
  @Get('public/upcoming')
  findPublicUpcoming() {
    return this.eventsService.findPublicUpcoming();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.findOne(id);
  }

  @Roles(UserRole.admin, UserRole.coordinator)
  @Get(':id/registrations')
  findRegistrations(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.findRegistrations(id);
  }

  @Roles(UserRole.admin, UserRole.coordinator)
  @Post()
  create(@Body() dto: CreateEventDto, @CurrentUser('userId') userId: string) {
    return this.eventsService.create(dto, userId);
  }

  @Roles(UserRole.admin, UserRole.coordinator)
  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateEventDto) {
    return this.eventsService.update(id, dto);
  }

  @Roles(UserRole.admin, UserRole.coordinator)
  @Patch(':id/status')
  updateStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateEventStatusDto) {
    return this.eventsService.updateStatus(id, dto);
  }

  @Roles(UserRole.admin)
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.eventsService.remove(id);
  }
}
