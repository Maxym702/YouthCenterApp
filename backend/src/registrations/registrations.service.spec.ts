import { Test } from '@nestjs/testing';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { EventStatus, RegistrationStatus, UserRole } from '@prisma/client';
import { RegistrationsService } from './registrations.service';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';

describe('RegistrationsService', () => {
  let service: RegistrationsService;
  let tx: {
    event: { findUnique: jest.Mock };
    member: { findUnique: jest.Mock };
    registration: {
      findUnique: jest.Mock;
      count: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      findFirst: jest.Mock;
    };
    notification: { create: jest.Mock };
  };
  let prisma: { $transaction: jest.Mock; member: { findUnique: jest.Mock } };
  let mailService: { sendEventRegistrationConfirmation: jest.Mock };

  const adminUser: AuthenticatedUser = { userId: 'admin-1', email: 'admin@a.com', role: 'admin' };
  const memberUser: AuthenticatedUser = { userId: 'user-1', email: 'm@a.com', role: 'member' };

  beforeEach(async () => {
    tx = {
      event: { findUnique: jest.fn() },
      member: { findUnique: jest.fn() },
      registration: {
        findUnique: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        findFirst: jest.fn(),
      },
      notification: { create: jest.fn() },
    };
    prisma = {
      $transaction: jest.fn().mockImplementation((cb) => cb(tx)),
      member: { findUnique: jest.fn() },
    };
    mailService = { sendEventRegistrationConfirmation: jest.fn().mockResolvedValue(undefined) };

    const moduleRef = await Test.createTestingModule({
      providers: [
        RegistrationsService,
        { provide: PrismaService, useValue: prisma },
        { provide: MailService, useValue: mailService },
      ],
    }).compile();

    service = moduleRef.get(RegistrationsService);
  });

  const baseEvent = {
    id: 'event-1',
    title: 'Літній табір',
    status: EventStatus.registration_open,
    maxParticipants: 2,
  };

  const baseMember = {
    id: 'member-1',
    userId: 'user-1',
    user: { email: 'member@example.com' },
  };

  describe('create', () => {
    it('throws NotFoundException when event does not exist', async () => {
      tx.event.findUnique.mockResolvedValue(null);

      await expect(
        service.create({ eventId: 'event-1', memberId: 'member-1' }, adminUser),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('throws BadRequestException when registration is not open', async () => {
      tx.event.findUnique.mockResolvedValue({ ...baseEvent, status: EventStatus.draft });

      await expect(
        service.create({ eventId: 'event-1', memberId: 'member-1' }, adminUser),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('throws ConflictException on duplicate active registration', async () => {
      tx.event.findUnique.mockResolvedValue(baseEvent);
      tx.member.findUnique.mockResolvedValue(baseMember);
      tx.registration.findUnique.mockResolvedValue({
        id: 'reg-1',
        status: RegistrationStatus.confirmed,
      });

      await expect(
        service.create({ eventId: 'event-1', memberId: 'member-1' }, adminUser),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('confirms registration when seats are available', async () => {
      tx.event.findUnique.mockResolvedValue(baseEvent);
      tx.member.findUnique.mockResolvedValue(baseMember);
      tx.registration.findUnique.mockResolvedValue(null);
      tx.registration.count.mockResolvedValue(1);
      tx.registration.create.mockResolvedValue({
        id: 'reg-new',
        status: RegistrationStatus.confirmed,
      });

      const result = await service.create({ eventId: 'event-1', memberId: 'member-1' }, adminUser);

      expect(result.status).toBe(RegistrationStatus.confirmed);
      expect(tx.registration.create).toHaveBeenCalledWith({
        data: { memberId: 'member-1', eventId: 'event-1', status: RegistrationStatus.confirmed },
      });
      expect(mailService.sendEventRegistrationConfirmation).toHaveBeenCalledWith(
        'member@example.com',
        'Літній табір',
        'confirmed',
      );
    });

    it('waitlists registration when event is full', async () => {
      tx.event.findUnique.mockResolvedValue(baseEvent);
      tx.member.findUnique.mockResolvedValue(baseMember);
      tx.registration.findUnique.mockResolvedValue(null);
      tx.registration.count.mockResolvedValue(2);
      tx.registration.create.mockResolvedValue({
        id: 'reg-new',
        status: RegistrationStatus.waitlist,
      });

      const result = await service.create({ eventId: 'event-1', memberId: 'member-1' }, adminUser);

      expect(result.status).toBe(RegistrationStatus.waitlist);
      expect(mailService.sendEventRegistrationConfirmation).toHaveBeenCalledWith(
        'member@example.com',
        'Літній табір',
        'waitlist',
      );
    });

    it('resolves member profile from JWT user when caller has member role', async () => {
      prisma.member.findUnique.mockResolvedValue(baseMember);
      tx.event.findUnique.mockResolvedValue(baseEvent);
      tx.member.findUnique.mockResolvedValue(baseMember);
      tx.registration.findUnique.mockResolvedValue(null);
      tx.registration.count.mockResolvedValue(0);
      tx.registration.create.mockResolvedValue({
        id: 'reg-new',
        status: RegistrationStatus.confirmed,
      });

      await service.create({ eventId: 'event-1' }, memberUser);

      expect(prisma.member.findUnique).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
    });

    it('throws NotFoundException when member has no linked member profile', async () => {
      prisma.member.findUnique.mockResolvedValue(null);

      await expect(service.create({ eventId: 'event-1' }, memberUser)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('cancel', () => {
    it('promotes the earliest waitlisted registration when a confirmed one is cancelled', async () => {
      tx.registration.findUnique.mockResolvedValue({
        id: 'reg-1',
        eventId: 'event-1',
        status: RegistrationStatus.confirmed,
        member: { userId: 'user-1' },
      });
      tx.registration.findFirst.mockResolvedValue({
        id: 'reg-2',
        member: { userId: 'user-2', user: { email: 'waiting@example.com' } },
        event: { title: 'Літній табір' },
      });

      await service.cancel('reg-1', adminUser);

      expect(tx.registration.update).toHaveBeenCalledWith({
        where: { id: 'reg-1' },
        data: { status: RegistrationStatus.cancelled },
      });
      expect(tx.registration.update).toHaveBeenCalledWith({
        where: { id: 'reg-2' },
        data: { status: RegistrationStatus.confirmed },
      });
      expect(mailService.sendEventRegistrationConfirmation).toHaveBeenCalledWith(
        'waiting@example.com',
        'Літній табір',
        'confirmed',
      );
    });
  });
});
