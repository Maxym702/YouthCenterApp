import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: { findUnique: jest.Mock };
    refreshToken: { create: jest.Mock; findUnique: jest.Mock; update: jest.Mock; updateMany: jest.Mock };
  };
  let jwtService: { signAsync: jest.Mock; verifyAsync: jest.Mock };

  beforeEach(async () => {
    prisma = {
      user: { findUnique: jest.fn() },
      refreshToken: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
    };
    jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed.jwt.token'),
      verifyAsync: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: (key: string) => `value-${key}`,
            get: (_key: string, fallback?: string) => fallback,
          },
        },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  describe('login', () => {
    it('throws UnauthorizedException when user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.login('missing@example.com', 'password')).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('throws UnauthorizedException when user is inactive', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@a.com',
        passwordHash: await bcrypt.hash('correct-password', 12),
        role: 'member',
        isActive: false,
      });

      await expect(service.login('a@a.com', 'correct-password')).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('throws UnauthorizedException when password does not match', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@a.com',
        passwordHash: await bcrypt.hash('correct-password', 12),
        role: 'member',
        isActive: true,
      });

      await expect(service.login('a@a.com', 'wrong-password')).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('returns tokens and sanitized user on successful login', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'a@a.com',
        passwordHash: await bcrypt.hash('correct-password', 12),
        role: 'admin',
        isActive: true,
      });
      prisma.refreshToken.create.mockResolvedValue({});

      const result = await service.login('a@a.com', 'correct-password');

      expect(result.accessToken).toBe('signed.jwt.token');
      expect(result.refreshToken).toBe('signed.jwt.token');
      expect(result.user).toEqual({ id: 'u1', email: 'a@a.com', role: 'admin' });
      expect(prisma.refreshToken.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('refresh', () => {
    it('rejects when stored refresh token is revoked', async () => {
      jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', jti: 'jti-1' });
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'jti-1',
        revoked: true,
        expiresAt: new Date(Date.now() + 10000),
        tokenHash: 'somehash',
      });

      await expect(service.refresh('token')).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('rejects when refresh token is expired', async () => {
      jwtService.verifyAsync.mockResolvedValue({ sub: 'u1', jti: 'jti-1' });
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 'jti-1',
        revoked: false,
        expiresAt: new Date(Date.now() - 10000),
        tokenHash: 'somehash',
      });

      await expect(service.refresh('token')).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('rejects when jwt verification fails', async () => {
      jwtService.verifyAsync.mockRejectedValue(new Error('invalid signature'));

      await expect(service.refresh('bad-token')).rejects.toBeInstanceOf(UnauthorizedException);
    });
  });
});
