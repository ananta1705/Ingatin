import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CategoriesService } from '../categories/categories.service.js';
import {
  createJakartaDueAt,
  getJakartaDateString,
  getJakartaDayOfWeek,
  shiftDateString,
} from '../tasks/jakarta-date.util.js';
import type { Task } from '../tasks/task.entity.js';
import { TasksService } from '../tasks/tasks.service.js';
import { ApplyTemplateDto } from './dto/apply-template.dto.js';
import { ROUTINE_TEMPLATES, type RoutineTemplate } from './templates.data.js';

@Injectable()
export class TemplatesService {
  constructor(
    private readonly categoriesService: CategoriesService,
    private readonly tasksService: TasksService,
  ) {}

  findAll(): ReadonlyArray<RoutineTemplate> {
    return ROUTINE_TEMPLATES;
  }

  async applyTemplate(
    userId: string,
    key: string,
    dto: ApplyTemplateDto,
  ): Promise<{ createdCount: number; tasks: Task[] }> {
    const template = ROUTINE_TEMPLATES.find((item) => item.key === key);
    if (!template) {
      throw new NotFoundException('Template rutinitas tidak ditemukan');
    }

    const categories = await this.categoriesService.findAllByUser(userId);
    const matchingCategory = categories.find(
      (cat) =>
        cat.name.toLowerCase() === template.defaultCategoryName.toLowerCase(),
    );

    const now = new Date();
    const todayStr = getJakartaDateString(now);
    const itemLookup = new Map(template.items.map((item) => [item.id, item]));

    const createdTasks: Task[] = [];

    for (const selected of dto.items) {
      const definition = itemLookup.get(selected.id);
      if (!definition) {
        throw new BadRequestException(
          `Item template '${selected.id}' tidak valid untuk template '${key}'`,
        );
      }

      const chosenTime = selected.time ?? definition.defaultTime;
      let targetDateStr = todayStr;

      if (definition.mondayOnly) {
        const dow = getJakartaDayOfWeek(now); // 0=Min, 1=Sen, ...
        const daysUntilMonday = dow === 1 ? 0 : dow === 0 ? 1 : 8 - dow;
        targetDateStr = shiftDateString(todayStr, daysUntilMonday);
      }

      let dueAt = createJakartaDueAt(targetDateStr, chosenTime);
      if (dueAt.getTime() <= now.getTime()) {
        if (definition.mondayOnly) {
          dueAt = createJakartaDueAt(shiftDateString(targetDateStr, 7), chosenTime);
        } else {
          // Jika jam hari ini sudah lewat, jadwalkan mulai hari kerja/besok berikutnya
          const tomorrowStr = shiftDateString(targetDateStr, 1);
          dueAt = createJakartaDueAt(tomorrowStr, chosenTime);
        }
      }

      const created = await this.tasksService.create(userId, {
        title: definition.title,
        description: definition.description,
        dueAt: dueAt.toISOString(),
        categoryId: matchingCategory?.id ?? null,
        priority: definition.priority,
        repeatRule: definition.repeatRule,
        reminderOffsets: [30],
      });
      createdTasks.push(created);
    }

    return {
      createdCount: createdTasks.length,
      tasks: createdTasks,
    };
  }
}
