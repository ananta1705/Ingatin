import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

export const DEFAULT_CATEGORIES: ReadonlyArray<{ name: string; color: string }> =
  [
    { name: 'Kuliah', color: '#3B82F6' },
    { name: 'Kerja', color: '#F5A524' },
    { name: 'Pribadi', color: '#3FA34D' },
  ];

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  async seedDefaultCategories(userId: string): Promise<Category[]> {
    const existing = await this.findAllByUser(userId);
    const existingNames = new Set(existing.map((c) => c.name.toLowerCase()));

    const toCreate = DEFAULT_CATEGORIES.filter(
      (item) => !existingNames.has(item.name.toLowerCase()),
    ).map((item) =>
      this.categoriesRepository.create({
        userId,
        name: item.name,
        color: item.color,
      }),
    );

    if (toCreate.length > 0) {
      const saved = await this.categoriesRepository.save(toCreate);
      return [...existing, ...saved];
    }

    return existing;
  }

  async findAllByUser(userId: string): Promise<Category[]> {
    return this.categoriesRepository.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
  }

  async findOneOwned(userId: string, categoryId: string): Promise<Category> {
    // Selalu filter dengan userId agar data milik user lain membalas 404 (tidak membocorkan keberadaan data)
    const category = await this.categoriesRepository.findOne({
      where: { id: categoryId, userId },
    });
    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }
    return category;
  }

  async create(userId: string, dto: CreateCategoryDto): Promise<Category> {
    const duplicate = await this.categoriesRepository
      .createQueryBuilder('category')
      .where('category.userId = :userId', { userId })
      .andWhere('LOWER(category.name) = LOWER(:name)', { name: dto.name })
      .getOne();

    if (duplicate) {
      throw new ConflictException('Nama kategori sudah ada');
    }

    const category = this.categoriesRepository.create({
      userId,
      name: dto.name,
      color: dto.color,
    });
    return this.categoriesRepository.save(category);
  }

  async update(
    userId: string,
    categoryId: string,
    dto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findOneOwned(userId, categoryId);

    if (dto.name && dto.name.toLowerCase() !== category.name.toLowerCase()) {
      const duplicate = await this.categoriesRepository
        .createQueryBuilder('category')
        .where('category.userId = :userId', { userId })
        .andWhere('LOWER(category.name) = LOWER(:name)', { name: dto.name })
        .andWhere('category.id != :categoryId', { categoryId })
        .getOne();

      if (duplicate) {
        throw new ConflictException('Nama kategori sudah ada');
      }
      category.name = dto.name;
    }

    if (dto.color) {
      category.color = dto.color;
    }

    return this.categoriesRepository.save(category);
  }

  async remove(userId: string, categoryId: string): Promise<{ deleted: true }> {
    const category = await this.findOneOwned(userId, categoryId);
    await this.categoriesRepository.remove(category);
    return { deleted: true };
  }
}
