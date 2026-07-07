import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { NotificationsService } from './notifications.service';
import { SendNotificationDto } from './dto/send-notification.dto';
import { QueryNotificationsDto } from './dto/query-notifications.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  findAll(@CurrentUser('userId') userId: string, @Query() query: QueryNotificationsDto) {
    return this.notificationsService.findAllForUser(userId, query);
  }

  @Patch('read-all')
  async markAllRead(@CurrentUser('userId') userId: string): Promise<void> {
    await this.notificationsService.markAllRead(userId);
  }

  @Patch(':id/read')
  markRead(@Param('id', ParseUUIDPipe) id: string, @CurrentUser('userId') userId: string) {
    return this.notificationsService.markRead(id, userId);
  }

  @Roles(UserRole.admin, UserRole.coordinator)
  @Post('send')
  sendToGroup(@Body() dto: SendNotificationDto) {
    return this.notificationsService.sendToGroup(dto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('userId') userId: string,
  ): Promise<void> {
    await this.notificationsService.remove(id, userId);
  }
}
