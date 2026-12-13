import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity.js';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  totalXp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Memetakan entity User ke DTO publik agar passwordHash tidak pernah bocor ke response.
 */
export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    totalXp: user.totalXp,
    level: Math.floor(user.totalXp / 100) + 1,
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    lastCompletedDate: user.lastCompletedDate,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email: email.trim().toLowerCase() },
    });
  }

  /**
   * Mengambil user beserta passwordHash secara eksplisit hanya untuk verifikasi login bcrypt.
   * Menggunakan QueryBuilder berparameter bernama untuk mencegah SQL Injection.
   */
  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async createUser(data: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<User> {
    const user = this.usersRepository.create({
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      passwordHash: data.passwordHash,
    });
    return this.usersRepository.save(user);
  }

  async saveUser(user: User): Promise<User> {
    return this.usersRepository.save(user);
  }
}
