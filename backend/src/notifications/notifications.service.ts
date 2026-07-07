import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { SendNotificationDto } from './dto/send-notification.dto';
import { QueryNotificationsDto } from './dto/query-notifications.dto';
import { buildPaginationMeta, paginationSkip } from '../common/utils/paginate.util';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  async findAllForUser(userId: string, query: QueryNotificationsDto) {
    const { page, limit, isRead } = query;
    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(isRead !== undefined ? { isRead } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip: paginationSkip(page, limit),
        take: limit,
        orderBy: { sentAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
    ]);

    return { data: items, meta: buildPaginationMeta(total, page, limit) };
  }

  async markRead(id: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({ where: { id } });
    if (!notification) {
      throw new NotFoundException('Сповіщення не знайдено');
    }
    if (notification.userId !== userId) {
      throw new ForbiddenException('Це не ваше сповіщення');
    }
    return this.prisma.notification.update({ where: { id }, data: { isRead: true } });
  }

  async markAllRead(userId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async remove(id: string, userId: string): Promise<void> {
    const notification = await this.prisma.notification.findUnique({ where: { id } });
    if (!notification) {
      throw new NotFoundException('Сповіщення не знайдено');
    }
    if (notification.userId !== userId) {
      throw new ForbiddenException('Це не ваше сповіщення');
    }
    await this.prisma.notification.delete({ where: { id } });
  }

  async sendToGroup(dto: SendNotificationDto): Promise<{ sentCount: number }> {
    const users = await this.prisma.user.findMany({
      where: {
        isActive: true,
        ...(dto.targetRole ? { role: dto.targetRole } : {}),
        ...(dto.userIds ? { id: { in: dto.userIds } } : {}),
      },
      select: { id: true, email: true },
    });

    await this.prisma.notification.createMany({
      data: users.map((user) => ({
        userId: user.id,
        title: dto.title,
        message: dto.message,
        type: dto.type,
      })),
    });

    void Promise.all(users.map((user) => this.mailService.send(user.email, dto.title, `<p>${dto.message}</p>`)));

    return { sentCount: users.length };
  }
}
