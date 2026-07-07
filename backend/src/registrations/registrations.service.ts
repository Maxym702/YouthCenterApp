import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventStatus, Prisma, RegistrationStatus, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { CreateRegistrationDto } from './dto/create-registration.dto';
import { MarkAttendanceDto } from './dto/mark-attendance.dto';
import { QueryRegistrationsDto } from './dto/query-registrations.dto';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { buildPaginationMeta, paginationSkip } from '../common/utils/paginate.util';

export interface RegistrationResult {
  id: string;
  status: RegistrationStatus;
  memberEmail: string;
  eventTitle: string;
}

@Injectable()
export class RegistrationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
  ) {}

  async findAll(query: QueryRegistrationsDto) {
    const { page, limit, eventId, memberId, status } = query;
    const where: Prisma.RegistrationWhereInput = {
      ...(eventId ? { eventId } : {}),
      ...(memberId ? { memberId } : {}),
      ...(status ? { status } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.registration.findMany({
        where,
        skip: paginationSkip(page, limit),
        take: limit,
        orderBy: { registeredAt: 'desc' },
        include: {
          member: { select: { id: true, firstName: true, lastName: true } },
          event: { select: { id: true, title: true, startDate: true } },
        },
      }),
      this.prisma.registration.count({ where }),
    ]);

    return { data: items, meta: buildPaginationMeta(total, page, limit) };
  }

  private async resolveMemberId(
    dto: CreateRegistrationDto,
    currentUser: AuthenticatedUser,
  ): Promise<string> {
    if (currentUser.role === UserRole.member) {
      const ownMember = await this.prisma.member.findUnique({
        where: { userId: currentUser.userId },
      });
      if (!ownMember) {
        throw new NotFoundException('Профіль члена для цього облікового запису не знайдено');
      }
      return ownMember.id;
    }

    if (!dto.memberId) {
      throw new BadRequestException('Вкажіть memberId для реєстрації члена на захід');
    }
    return dto.memberId;
  }

  async create(
    dto: CreateRegistrationDto,
    currentUser: AuthenticatedUser,
  ): Promise<RegistrationResult> {
    const memberId = await this.resolveMemberId(dto, currentUser);

    const result = await this.prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: dto.eventId } });
      if (!event) {
        throw new NotFoundException('Захід не знайдено');
      }
      if (event.status !== EventStatus.registration_open) {
        throw new BadRequestException('Реєстрація на цей захід наразі недоступна');
      }

      const member = await tx.member.findUnique({
        where: { id: memberId },
        include: { user: { select: { email: true } } },
      });
      if (!member) {
        throw new NotFoundException('Члена не знайдено');
      }

      const existing = await tx.registration.findUnique({
        where: { memberId_eventId: { memberId, eventId: dto.eventId } },
      });
      if (existing && existing.status !== RegistrationStatus.cancelled) {
        throw new ConflictException('Цей член вже зареєстрований на цей захід');
      }

      const confirmedCount = await tx.registration.count({
        where: { eventId: dto.eventId, status: RegistrationStatus.confirmed },
      });
      const status =
        confirmedCount < event.maxParticipants
          ? RegistrationStatus.confirmed
          : RegistrationStatus.waitlist;

      const registration = existing
        ? await tx.registration.update({
            where: { id: existing.id },
            data: { status, attended: false, registeredAt: new Date() },
          })
        : await tx.registration.create({
            data: { memberId, eventId: dto.eventId, status },
          });

      await tx.notification.create({
        data: {
          userId: member.userId,
          title: 'Реєстрація на захід',
          message:
            status === RegistrationStatus.confirmed
              ? `Вашу реєстрацію на захід "${event.title}" підтверджено.`
              : `Вас додано до списку очікування на захід "${event.title}".`,
          type: 'registration',
        },
      });

      return {
        id: registration.id,
        status: registration.status,
        memberEmail: member.user.email,
        eventTitle: event.title,
      };
    });

    void this.mailService.sendEventRegistrationConfirmation(
      result.memberEmail,
      result.eventTitle,
      result.status === RegistrationStatus.confirmed ? 'confirmed' : 'waitlist',
    );

    return result;
  }

  async cancel(id: string, currentUser: AuthenticatedUser): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const registration = await tx.registration.findUnique({
        where: { id },
        include: { member: true },
      });
      if (!registration) {
        throw new NotFoundException('Реєстрацію не знайдено');
      }

      if (
        currentUser.role === UserRole.member &&
        registration.member.userId !== currentUser.userId
      ) {
        throw new ForbiddenException('Ви можете скасувати лише власну реєстрацію');
      }

      if (registration.status === RegistrationStatus.cancelled) {
        return;
      }

      const wasConfirmed = registration.status === RegistrationStatus.confirmed;

      await tx.registration.update({
        where: { id },
        data: { status: RegistrationStatus.cancelled },
      });

      if (wasConfirmed) {
        const nextWaiting = await tx.registration.findFirst({
          where: { eventId: registration.eventId, status: RegistrationStatus.waitlist },
          orderBy: { registeredAt: 'asc' },
          include: { member: { include: { user: { select: { email: true } } } }, event: true },
        });

        if (nextWaiting) {
          await tx.registration.update({
            where: { id: nextWaiting.id },
            data: { status: RegistrationStatus.confirmed },
          });
          await tx.notification.create({
            data: {
              userId: nextWaiting.member.userId,
              title: 'Місце звільнилося',
              message: `Вашу реєстрацію на захід "${nextWaiting.event.title}" підтверджено — звільнилося місце.`,
              type: 'registration',
            },
          });
          void this.mailService.sendEventRegistrationConfirmation(
            nextWaiting.member.user.email,
            nextWaiting.event.title,
            'confirmed',
          );
        }
      }
    });
  }

  async markAttendance(id: string, dto: MarkAttendanceDto) {
    const registration = await this.prisma.registration.findUnique({ where: { id } });
    if (!registration) {
      throw new NotFoundException('Реєстрацію не знайдено');
    }
    return this.prisma.registration.update({
      where: { id },
      data: { attended: dto.attended },
    });
  }
}
