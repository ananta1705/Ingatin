import { Module } from '@nestjs/common';
import { CategoriesModule } from '../categories/categories.module.js';
import { TasksModule } from '../tasks/tasks.module.js';
import { TemplatesController } from './templates.controller.js';
import { TemplatesService } from './templates.service.js';

@Module({
  imports: [CategoriesModule, TasksModule],
  controllers: [TemplatesController],
  providers: [TemplatesService],
})
export class TemplatesModule {}
