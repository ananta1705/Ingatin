import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Category } from '../categories/category.entity.js';
import { User } from '../users/user.entity.js';
import { type PublicUser, toPublicUser } from '../users/users.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { QueryTasksDto } from './dto/query-tasks.dto.js';
import { CreateSubtaskDto, UpdateSubtaskDto } from './dto/subtask.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import {
  computeNextRecurringDueAt,
  getJakartaDateString,
  getJakartaDayBounds,
  getJakartaShortDayLabel,
  shiftDateString,
} from './jakarta-date.util.js';
import { Subtask } from './subtask.entity.js';
import { Task } from './task.entity.js';
import { RepeatRule, TaskPriority, TaskStatus } from './task.enums.js';

export interface TaskListResult {
  items: Task[];
  total: number;
  page: number;
  limit: number;
}

export interface TaskSummaryResult {
  todayTotal: number;
  todayCompleted: number;
  overdueCount: number;
  xpToday: number;
  nextTask: Task | null;
  todayTasks: Task[];
}

export interface CompleteTaskResult {
  task: Task;
  nextTask: Task | null;
  xpEarned: number;
  bonusXp: number;
  user: PublicUser;
}

export interface DailyCompletedStat {
  date: string;
  label: string;
  count: number;
}

export interface CategoryStat {
  categoryId: string | null;
  name: string;
  color: string;
  total: number;
  completed: number;
}

export interface TaskStatsResult {
  dailyCompleted: DailyCompletedStat[];
  byCategory: CategoryStat[];
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
}

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly tasksRepository: Repository<Task>,
    @InjectRepository(Subtask)
    private readonly subtasksRepository: Repository<Subtask>,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(userId: string, query: QueryTasksDto): Promise<TaskListResult> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;

    // Seluruh query memakai QueryBuilder dengan parameter bernama untuk mencegah SQL Injection
    const qb = this.tasksRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.category', 'category')
      .leftJoinAndSelect('task.subtasks', 'subtasks')
      .where('task.userId = :userId', { userId });

    if (query.from) {
      qb.andWhere('task.dueAt >= :from', { from: new Date(query.from) });
    }
    if (query.to) {
      qb.andWhere('task.dueAt <= :to', { to: new Date(query.to) });
    }
    if (query.categoryId) {
      qb.andWhere('task.categoryId = :categoryId', {
        categoryId: query.categoryId,
      });
    }
    if (query.status) {
      qb.andWhere('task.status = :status', { status: query.status });
    }
    if (query.priority) {
      qb.andWhere('task.priority = :priority', { priority: query.priority });
    }
    if (query.q) {
      qb.andWhere('task.title ILIKE :q', { q: `%${query.q}%` });
    }

    qb.orderBy('task.dueAt', 'ASC')
      .addOrderBy('subtasks.position', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit };
  }

  async findOneOwned(userId: string, taskId: string): Promise<Task> {
    const task = await this.tasksRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.category', 'category')
      .leftJoinAndSelect('task.subtasks', 'subtasks')
      .where('task.id = :taskId', { taskId })
      .andWhere('task.userId = :userId', { userId })
      .orderBy('subtasks.position', 'ASC')
      .getOne();

    if (!task) {
      throw new NotFoundException('Tugas tidak ditemukan');
    }
    return task;
  }

  async create(userId: string, dto: CreateTaskDto): Promise<Task> {
    const categoryId = await this.resolveOwnedCategoryId(userId, dto.categoryId);

    const savedId = await this.dataSource.transaction(async (manager) => {
      const taskRepo = manager.getRepository(Task);
      const subtaskRepo = manager.getRepository(Subtask);

      const task = taskRepo.create({
        userId,
        categoryId,
        title: dto.title,
        description: dto.description ?? null,
        dueAt: new Date(dto.dueAt),
        priority: dto.priority ?? TaskPriority.MEDIUM,
        status: TaskStatus.TODO,
        link: dto.link ?? null,
        repeatRule: dto.repeatRule ?? RepeatRule.NONE,
        reminderOffsets: dto.reminderOffsets ?? [],
        completedAt: null,
        xpAwarded: 0,
      });

      const createdTask = await taskRepo.save(task);

      if (dto.subtasks && dto.subtasks.length > 0) {
        const subtaskEntities = dto.subtasks.map((item, idx) =>
          subtaskRepo.create({
            taskId: createdTask.id,
            title: item.title,
            isDone: false,
            position: idx,
          }),
        );
        await subtaskRepo.save(subtaskEntities);
      }

      return createdTask.id;
    });

    return this.findOneOwned(userId, savedId);
  }

  async update(
    userId: string,
    taskId: string,
    dto: UpdateTaskDto,
  ): Promise<Task> {
    const task = await this.findOneOwned(userId, taskId);

    if (dto.categoryId !== undefined) {
      task.categoryId = await this.resolveOwnedCategoryId(
        userId,
        dto.categoryId,
      );
    }
    if (dto.title !== undefined) {
      task.title = dto.title;
    }
    if (dto.description !== undefined) {
      task.description = dto.description;
    }
    if (dto.dueAt !== undefined) {
      task.dueAt = new Date(dto.dueAt);
    }
    if (dto.priority !== undefined) {
      task.priority = dto.priority;
    }
    if (dto.status !== undefined) {
      task.status = dto.status;
      task.completedAt = dto.status === TaskStatus.DONE ? new Date() : null;
    }
    if (dto.link !== undefined) {
      task.link = dto.link;
    }
    if (dto.repeatRule !== undefined) {
      task.repeatRule = dto.repeatRule;
    }
    if (dto.reminderOffsets !== undefined) {
      task.reminderOffsets = dto.reminderOffsets;
    }

    await this.tasksRepository.save(task);
    return this.findOneOwned(userId, taskId);
  }

  async remove(userId: string, taskId: string): Promise<{ deleted: true }> {
    const task = await this.findOneOwned(userId, taskId);
    await this.tasksRepository.remove(task);
    return { deleted: true };
  }

  async snooze(userId: string, taskId: string): Promise<Task> {
    const task = await this.findOneOwned(userId, taskId);
    const nextDueAt = new Date(task.dueAt.getTime() + 24 * 60 * 60 * 1000);
    task.dueAt = nextDueAt;
    await this.tasksRepository.save(task);
    return this.findOneOwned(userId, taskId);
  }

  async complete(userId: string, taskId: string): Promise<CompleteTaskResult> {
    const result = await this.dataSource.transaction(async (manager) => {
      const taskRepo = manager.getRepository(Task);
      const subtaskRepo = manager.getRepository(Subtask);
      const userRepo = manager.getRepository(User);

      const task = await taskRepo
        .createQueryBuilder('task')
        .leftJoinAndSelect('task.category', 'category')
        .leftJoinAndSelect('task.subtasks', 'subtasks')
        .where('task.id = :taskId', { taskId })
        .andWhere('task.userId = :userId', { userId })
        .orderBy('subtasks.position', 'ASC')
        .getOne();

      if (!task) {
        throw new NotFoundException('Tugas tidak ditemukan');
      }

      const user = await userRepo.findOne({ where: { id: userId } });
      if (!user) {
        throw new NotFoundException('Pengguna tidak ditemukan');
      }

      if (task.status === TaskStatus.DONE) {
        return {
          taskId: task.id,
          nextTaskId: null as string | null,
          xpEarned: 0,
          bonusXp: 0,
          user,
        };
      }

      const now = new Date();
      task.status = TaskStatus.DONE;
      task.completedAt = now;

      // Hitung XP dasar: +15 jika tepat waktu, +5 jika terlambat
      const baseXp = now.getTime() <= task.dueAt.getTime() ? 15 : 5;

      // Perbarui streak berdasarkan tanggal zona Asia/Jakarta
      const todayStr = getJakartaDateString(now);
      const yesterdayStr = shiftDateString(todayStr, -1);

      if (user.lastCompletedDate === todayStr) {
        if (user.currentStreak === 0) {
          user.currentStreak = 1;
        }
      } else if (user.lastCompletedDate === yesterdayStr) {
        user.currentStreak += 1;
      } else {
        user.currentStreak = 1;
      }

      user.longestStreak = Math.max(user.longestStreak, user.currentStreak);
      user.lastCompletedDate = todayStr;

      // Simpan tugas yang baru diselesaikan sebelum mengecek bonus harian
      task.xpAwarded = baseXp;
      await taskRepo.save(task);

      const { start, end } = getJakartaDayBounds(todayStr);
      const remainingTodoToday = await taskRepo
        .createQueryBuilder('t')
        .where('t.userId = :userId', { userId })
        .andWhere('t.dueAt >= :start AND t.dueAt <= :end', { start, end })
        .andWhere('t.status = :todoStatus', { todoStatus: TaskStatus.TODO })
        .getCount();

      const totalDueToday = await taskRepo
        .createQueryBuilder('t')
        .where('t.userId = :userId', { userId })
        .andWhere('t.dueAt >= :start AND t.dueAt <= :end', { start, end })
        .getCount();

      let bonusXp = 0;
      if (totalDueToday > 0 && remainingTodoToday === 0) {
        bonusXp = 10;
        task.xpAwarded = baseXp + bonusXp;
        await taskRepo.save(task);
      }

      const xpEarned = baseXp + bonusXp;
      user.totalXp += xpEarned;
      const savedUser = await userRepo.save(user);

      // Jika tugas berulang, buat kejadian berikutnya dan salin subtugas dengan status belum selesai
      let nextTaskId: string | null = null;
      const nextDueAt = computeNextRecurringDueAt(task.dueAt, task.repeatRule);
      if (nextDueAt) {
        const nextTaskEntity = taskRepo.create({
          userId: task.userId,
          categoryId: task.categoryId,
          title: task.title,
          description: task.description,
          dueAt: nextDueAt,
          priority: task.priority,
          status: TaskStatus.TODO,
          link: task.link,
          repeatRule: task.repeatRule,
          reminderOffsets: task.reminderOffsets,
          completedAt: null,
          xpAwarded: 0,
        });
        const savedNextTask = await taskRepo.save(nextTaskEntity);
        nextTaskId = savedNextTask.id;

        if (task.subtasks && task.subtasks.length > 0) {
          const clonedSubtasks = task.subtasks.map((sub, idx) =>
            subtaskRepo.create({
              taskId: savedNextTask.id,
              title: sub.title,
              isDone: false,
              position: idx,
            }),
          );
          await subtaskRepo.save(clonedSubtasks);
        }
      }

      return {
        taskId: task.id,
        nextTaskId,
        xpEarned,
        bonusXp,
        user: savedUser,
      };
    });

    const completedTask = await this.findOneOwned(userId, result.taskId);
    const nextTask = result.nextTaskId
      ? await this.findOneOwned(userId, result.nextTaskId)
      : null;

    return {
      task: completedTask,
      nextTask,
      xpEarned: result.xpEarned,
      bonusXp: result.bonusXp,
      user: toPublicUser(result.user),
    };
  }

  async getSummary(userId: string): Promise<TaskSummaryResult> {
    const now = new Date();
    const todayStr = getJakartaDateString(now);
    const { start, end } = getJakartaDayBounds(todayStr);

    const todayAll = await this.tasksRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.category', 'category')
      .leftJoinAndSelect('task.subtasks', 'subtasks')
      .where('task.userId = :userId', { userId })
      .andWhere('task.dueAt >= :start AND task.dueAt <= :end', { start, end })
      .orderBy('task.dueAt', 'ASC')
      .addOrderBy('subtasks.position', 'ASC')
      .getMany();

    const todayTotal = todayAll.length;
    const todayCompleted = todayAll.filter(
      (t) => t.status === TaskStatus.DONE,
    ).length;

    const overdueCount = await this.tasksRepository
      .createQueryBuilder('task')
      .where('task.userId = :userId', { userId })
      .andWhere('task.status = :status', { status: TaskStatus.TODO })
      .andWhere('task.dueAt < :now', { now })
      .getCount();

    const xpTodayRow = await this.tasksRepository
      .createQueryBuilder('task')
      .select('COALESCE(SUM(task.xpAwarded), 0)', 'sum')
      .where('task.userId = :userId', { userId })
      .andWhere('task.completedAt >= :start AND task.completedAt <= :end', {
        start,
        end,
      })
      .getRawOne<{ sum: string }>();
    const xpToday = Number(xpTodayRow?.sum ?? 0);

    // Cari tugas todo terdekat yang belum lewat deadline; jika tidak ada, ambil tugas todo terlambat terdekat
    let nextTask = await this.tasksRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.category', 'category')
      .leftJoinAndSelect('task.subtasks', 'subtasks')
      .where('task.userId = :userId', { userId })
      .andWhere('task.status = :status', { status: TaskStatus.TODO })
      .andWhere('task.dueAt >= :now', { now })
      .orderBy('task.dueAt', 'ASC')
      .addOrderBy('subtasks.position', 'ASC')
      .getOne();

    if (!nextTask) {
      nextTask = await this.tasksRepository
        .createQueryBuilder('task')
        .leftJoinAndSelect('task.category', 'category')
        .leftJoinAndSelect('task.subtasks', 'subtasks')
        .where('task.userId = :userId', { userId })
        .andWhere('task.status = :status', { status: TaskStatus.TODO })
        .orderBy('task.dueAt', 'ASC')
        .addOrderBy('subtasks.position', 'ASC')
        .getOne();
    }

    // Ambil maksimal 5 tugas untuk chip di kartu hero (prioritaskan todo hari ini, lalu todo lain terdekat)
    const todayTodo = todayAll.filter((t) => t.status === TaskStatus.TODO);
    let heroChips = todayTodo.slice(0, 5);
    if (heroChips.length < 5) {
      const existingIds = heroChips.map((t) => t.id);
      const extraQb = this.tasksRepository
        .createQueryBuilder('task')
        .leftJoinAndSelect('task.category', 'category')
        .leftJoinAndSelect('task.subtasks', 'subtasks')
        .where('task.userId = :userId', { userId })
        .andWhere('task.status = :status', { status: TaskStatus.TODO })
        .orderBy('task.dueAt', 'ASC')
        .take(5 - heroChips.length);

      if (existingIds.length > 0) {
        extraQb.andWhere('task.id NOT IN (:...existingIds)', { existingIds });
      }
      const extraTasks = await extraQb.getMany();
      heroChips = [...heroChips, ...extraTasks];
    }

    return {
      todayTotal,
      todayCompleted,
      overdueCount,
      xpToday,
      nextTask,
      todayTasks: heroChips,
    };
  }

  async getStats(userId: string): Promise<TaskStatsResult> {
    const now = new Date();
    const todayStr = getJakartaDateString(now);
    const weekStartStr = shiftDateString(todayStr, -6);
    const { start: weekStart } = getJakartaDayBounds(weekStartStr);
    const { end: weekEnd } = getJakartaDayBounds(todayStr);

    const completedWeekTasks = await this.tasksRepository
      .createQueryBuilder('task')
      .where('task.userId = :userId', { userId })
      .andWhere('task.status = :status', { status: TaskStatus.DONE })
      .andWhere('task.completedAt >= :weekStart AND task.completedAt <= :weekEnd', {
        weekStart,
        weekEnd,
      })
      .getMany();

    const countsByDate = new Map<string, number>();
    for (const task of completedWeekTasks) {
      if (!task.completedAt) continue;
      const dateKey = getJakartaDateString(task.completedAt);
      countsByDate.set(dateKey, (countsByDate.get(dateKey) ?? 0) + 1);
    }

    const dailyCompleted: DailyCompletedStat[] = [];
    for (let offset = -6; offset <= 0; offset += 1) {
      const dateStr = shiftDateString(todayStr, offset);
      dailyCompleted.push({
        date: dateStr,
        label: getJakartaShortDayLabel(dateStr),
        count: countsByDate.get(dateStr) ?? 0,
      });
    }

    const allTasks = await this.tasksRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.category', 'category')
      .where('task.userId = :userId', { userId })
      .getMany();

    const categoryMap = new Map<string, CategoryStat>();
    for (const task of allTasks) {
      const key = task.category?.id ?? 'uncategorized';
      const current = categoryMap.get(key) ?? {
        categoryId: task.category?.id ?? null,
        name: task.category?.name ?? 'Tanpa Kategori',
        color: task.category?.color ?? '#8A7B6B',
        total: 0,
        completed: 0,
      };
      current.total += 1;
      if (task.status === TaskStatus.DONE) {
        current.completed += 1;
      }
      categoryMap.set(key, current);
    }

    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter(
      (t) => t.status === TaskStatus.DONE,
    ).length;
    const overdueTasks = allTasks.filter(
      (t) => t.status === TaskStatus.TODO && t.dueAt.getTime() < now.getTime(),
    ).length;

    return {
      dailyCompleted,
      byCategory: Array.from(categoryMap.values()),
      totalTasks,
      completedTasks,
      overdueTasks,
    };
  }

  async addSubtask(
    userId: string,
    taskId: string,
    dto: CreateSubtaskDto,
  ): Promise<Subtask> {
    const task = await this.findOneOwned(userId, taskId);
    const nextPosition =
      dto.position ??
      (task.subtasks?.reduce((max, item) => Math.max(max, item.position), -1) ??
        -1) +
        1;

    const subtask = this.subtasksRepository.create({
      taskId: task.id,
      title: dto.title,
      isDone: false,
      position: nextPosition,
    });
    return this.subtasksRepository.save(subtask);
  }

  async updateSubtask(
    userId: string,
    taskId: string,
    subtaskId: string,
    dto: UpdateSubtaskDto,
  ): Promise<Subtask> {
    await this.findOneOwned(userId, taskId);
    const subtask = await this.subtasksRepository.findOne({
      where: { id: subtaskId, taskId },
    });
    if (!subtask) {
      throw new NotFoundException('Subtugas tidak ditemukan');
    }

    if (dto.title !== undefined) {
      subtask.title = dto.title;
    }
    if (dto.isDone !== undefined) {
      subtask.isDone = dto.isDone;
    }
    if (dto.position !== undefined) {
      subtask.position = dto.position;
    }
    return this.subtasksRepository.save(subtask);
  }

  async removeSubtask(
    userId: string,
    taskId: string,
    subtaskId: string,
  ): Promise<{ deleted: true }> {
    await this.findOneOwned(userId, taskId);
    const subtask = await this.subtasksRepository.findOne({
      where: { id: subtaskId, taskId },
    });
    if (!subtask) {
      throw new NotFoundException('Subtugas tidak ditemukan');
    }
    await this.subtasksRepository.remove(subtask);
    return { deleted: true };
  }

  private async resolveOwnedCategoryId(
    userId: string,
    categoryId: string | null | undefined,
  ): Promise<string | null> {
    if (!categoryId) {
      return null;
    }
    const category = await this.categoriesRepository.findOne({
      where: { id: categoryId, userId },
    });
    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }
    return category.id;
  }
}
