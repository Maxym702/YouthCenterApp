import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { EventStatus, Prisma, RegistrationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { UpdateEventStatusDto } from './dto/update-event-status.dto';
import { QueryEventsDto } from './dto/query-events.dto';
import { buildPaginationMeta, paginationSkip } from '../common/utils/paginate.util';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryEventsDto) {
    const { page, limit, status, from, to, search } = query;

    const where: Prisma.EventWhereInput = {
      ...(status ? { status } : {}),
      ...(search ? { title: { contains: search, mode: 'insensitive' } } : {}),
      ...(from || to
        ? {
            startDate: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip: paginationSkip(page, limit),
        take: limit,
        orderBy: { startDate: 'asc' },
        include: { _count: { select: { registrations: true } } },
      }),
      this.prisma.event.count({ where }),
    ]);

    return { data: items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findPublicUpcoming(limit = 10) {
    const events = await this.prisma.event.findMany({
      where: {
        status: { in: [EventStatus.published, EventStatus.registration_open] },
        startDate: { gt: new Date() },
      },
      orderBy: { startDate: 'asc' },
      take: limit,
      include: {
        registrations: { where: { status: RegistrationStatus.confirmed }, select: { id: true } },
      },
    });

    return events.map((event) => ({
      id: event.id,
      title: event.title,
      description: event.description,
      startDate: event.startDate,
      endDate: event.endDate,
      location: event.location,
      status: event.status,
      availableSeats: Math.max(0, event.maxParticipants - event.registrations.length),
    }));
  }

  async findOne(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: { _count: { select: { registrations: true } } },
    });
    if (!event) {
      throw new NotFoundException('Захід не знайдено');
    }
    return event;
  }

  async create(dto: CreateEventDto, createdBy: string) {
    this.assertDateOrder(dto.startDate, dto.endDate);

    return this.prisma.event.create({
      data: {
        title: dto.title,
        description: dto.description,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        location: dto.location,
        maxParticipants: dto.maxParticipants,
        createdBy,
      },
    });
  }

  async update(id: string, dto: UpdateEventDto) {
    const event = await this.findOne(id);

    const startDate = dto.startDate ? new Date(dto.startDate) : event.startDate;
    const endDate = dto.endDate ? new Date(dto.endDate) : event.endDate;
    this.assertDateOrder(startDate.toISOString(), endDate.toISOString());

    return this.prisma.event.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        startDate,
        endDate,
        location: dto.location,
        maxParticipants: dto.maxParticipants,
      },
    });
  }

  async updateStatus(id: string, dto: UpdateEventStatusDto) {
    await this.findOne(id);
    return this.prisma.event.update({ where: { id }, data: { status: dto.status } });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.event.delete({ where: { id } });
  }

  async findRegistrations(id: string) {
    await this.findOne(id);
    return this.prisma.registration.findMany({
      where: { eventId: id },
      include: {
        member: { select: { id: true, userId: true, firstName: true, lastName: true, phone: true } },
      },
      orderBy: [{ status: 'asc' }, { registeredAt: 'asc' }],
    });
  }

  private assertDateOrder(startDate: string, endDate: string): void {
    if (new Date(startDate) >= new Date(endDate)) {
      throw new BadRequestException('Дата завершення має бути пізнішою за дату початку');
    }
  }
}
