import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { UpdateMemberStatusDto } from './dto/update-member-status.dto';
import { QueryMembersDto } from './dto/query-members.dto';
import { buildPaginationMeta, paginationSkip } from '../common/utils/paginate.util';

const memberInclude = {
  user: { select: { id: true, email: true, isActive: true } },
} satisfies Prisma.MemberInclude;

@Injectable()
export class MembersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryMembersDto) {
    const { page, limit, status, membershipType, search } = query;

    const where: Prisma.MemberWhereInput = {
      ...(status ? { status } : {}),
      ...(membershipType ? { membershipType } : {}),
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
              { user: { email: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.member.findMany({
        where,
        include: memberInclude,
        skip: paginationSkip(page, limit),
        take: limit,
        orderBy: { joinedAt: 'desc' },
      }),
      this.prisma.member.count({ where }),
    ]);

    return { data: items, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const member = await this.prisma.member.findUnique({
      where: { id },
      include: memberInclude,
    });
    if (!member) {
      throw new NotFoundException('Члена не знайдено');
    }
    return member;
  }

  async create(dto: CreateMemberDto) {
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) {
      throw new NotFoundException('Обліковий запис користувача не знайдено');
    }

    const existingMember = await this.prisma.member.findUnique({ where: { userId: dto.userId } });
    if (existingMember) {
      throw new ConflictException('Для цього облікового запису вже створено профіль члена');
    }

    return this.prisma.member.create({
      data: {
        userId: dto.userId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : null,
        phone: dto.phone,
        membershipType: dto.membershipType,
        joinedAt: new Date(dto.joinedAt),
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      },
      include: memberInclude,
    });
  }

  async update(id: string, dto: UpdateMemberDto) {
    await this.findOne(id);

    return this.prisma.member.update({
      where: { id },
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
        phone: dto.phone,
        membershipType: dto.membershipType,
        joinedAt: dto.joinedAt ? new Date(dto.joinedAt) : undefined,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      },
      include: memberInclude,
    });
  }

  async updateStatus(id: string, dto: UpdateMemberStatusDto) {
    await this.findOne(id);
    return this.prisma.member.update({
      where: { id },
      data: { status: dto.status },
      include: memberInclude,
    });
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.member.delete({ where: { id } });
  }

  async findEvents(id: string) {
    await this.findOne(id);
    return this.prisma.registration.findMany({
      where: { memberId: id },
      include: { event: true },
      orderBy: { registeredAt: 'desc' },
    });
  }
}
