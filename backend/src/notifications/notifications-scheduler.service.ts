import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { MemberStatus, RegistrationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

function startOfDayOffset(days: number): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

@Injectable()
export class NotificationsSchedulerService {
  private readonly logger = new Logger(NotificationsSchedulerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async expireOverdueMemberships(): Promise<void> {
    const now = new Date();
    const overdue = await this.prisma.member.findMany({
      where: {
        status: { not: MemberStatus.expired },
        expiresAt: { lt: now },
      },
      include: { user: true },
    });

    for (const member of overdue) {
      await this.prisma.member.update({
        where: { id: member.id },
        data: { status: MemberStatus.expired },
      });
      await this.prisma.notification.create({
        data: {
          userId: member.userId,
          title: 'Членство закінчилося',
          message: `Термін дії вашого членства закінчився ${member.expiresAt?.toLocaleDateString('uk-UA')}.`,
          type: 'membership',
        },
      });
    }

    if (overdue.length > 0) {
      this.logger.log(`Позначено ${overdue.length} членство(а) як прострочені`);
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async warnUpcomingMembershipExpiry(): Promise<void> {
    for (const daysLeft of [30, 7]) {
      const rangeStart = startOfDayOffset(daysLeft);
      const rangeEnd = startOfDayOffset(daysLeft + 1);

      const expiringMembers = await this.prisma.member.findMany({
        where: {
          status: MemberStatus.active,
          expiresAt: { gte: rangeStart, lt: rangeEnd },
        },
        include: { user: true },
      });

      for (const member of expiringMembers) {
        if (!member.expiresAt) continue;

        await this.prisma.notification.create({
          data: {
            userId: member.userId,
            title: `Членство закінчується через ${daysLeft} дн.`,
            message: `Ваше членство закінчується ${member.expiresAt.toLocaleDateString('uk-UA')}.`,
            type: 'membership',
          },
        });
        await this.mailService.sendMembershipExpiryWarning(
          member.user.email,
          daysLeft,
          member.expiresAt,
        );
      }
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async sendUpcomingEventReminders(): Promise<void> {
    const now = new Date();
    const windowStart = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const windowEnd = new Date(now.getTime() + 25 * 60 * 60 * 1000);

    const upcomingEvents = await this.prisma.event.findMany({
      where: {
        startDate: { gte: windowStart, lt: windowEnd },
        status: { in: ['registration_open', 'registration_closed', 'published'] },
      },
    });

    for (const event of upcomingEvents) {
      const confirmedRegistrations = await this.prisma.registration.findMany({
        where: { eventId: event.id, status: RegistrationStatus.confirmed },
        include: { member: { include: { user: true } } },
      });

      for (const registration of confirmedRegistrations) {
        await this.prisma.notification.create({
          data: {
            userId: registration.member.userId,
            title: 'Нагадування про захід',
            message: `Захід "${event.title}" відбудеться завтра, ${event.startDate.toLocaleString('uk-UA')}.`,
            type: 'reminder',
          },
        });
        await this.mailService.sendEventReminder(
          registration.member.user.email,
          event.title,
          event.startDate,
        );
      }
    }
  }
}
