import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { CategoriesService } from '../categories/categories.service.js';
import {
  type PublicUser,
  UsersService,
  toPublicUser,
} from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

const BCRYPT_SALT_ROUNDS = 10;

export interface AuthResponse {
  accessToken: string;
  user: PublicUser;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly categoriesService: CategoriesService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    // Hash password dengan bcrypt (10 salt rounds); plaintext tidak pernah disimpan
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);
    const user = await this.usersService.createUser({
      name: dto.name,
      email: dto.email,
      passwordHash,
    });

    await this.categoriesService.seedDefaultCategories(user.id);

    const accessToken = await this.signToken(user.id, user.email);
    return {
      accessToken,
      user: toPublicUser(user),
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmailWithPassword(dto.email);

    // Gunakan pesan error generik agar penyerang tidak bisa menebak apakah email terdaftar
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const accessToken = await this.signToken(user.id, user.email);
    return {
      accessToken,
      user: toPublicUser(user),
    };
  }

  async getMe(userId: string): Promise<PublicUser> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }
    return toPublicUser(user);
  }

  private async signToken(userId: string, email: string): Promise<string> {
    // Payload JWT ringkas: sub (ID user) dan email, ditandatangani dengan JWT_SECRET
    return this.jwtService.signAsync({
      sub: userId,
      email,
    });
  }
}
