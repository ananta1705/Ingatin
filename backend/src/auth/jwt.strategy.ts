import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service.js';
import type { AuthenticatedUser } from './decorators/current-user.decorator.js';

export interface JwtPayload {
  sub: string;
  email: string;
}

/**
 * Strategi Passport JWT: mengekstrak token dari header `Authorization: Bearer <token>`,
 * memverifikasi tanda tangan dengan JWT_SECRET, dan memastikan user masih ada di database.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    const jwtSecret = configService.get<string>('JWT_SECRET');
    if (!jwtSecret) {
      throw new Error('JWT_SECRET wajib dikonfigurasi di environment');
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    if (!payload.sub || !payload.email) {
      throw new UnauthorizedException('Token tidak valid');
    }
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Sesi pengguna tidak ditemukan');
    }
    return {
      userId: user.id,
      email: user.email,
    };
  }
}
