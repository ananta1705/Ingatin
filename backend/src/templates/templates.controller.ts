import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { Task } from '../tasks/task.entity.js';
import { ApplyTemplateDto } from './dto/apply-template.dto.js';
import type { RoutineTemplate } from './templates.data.js';
import { TemplatesService } from './templates.service.js';

@UseGuards(JwtAuthGuard)
@Controller('templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  findAll(): ReadonlyArray<RoutineTemplate> {
    return this.templatesService.findAll();
  }

  @Post(':key/apply')
  apply(
    @CurrentUser() user: AuthenticatedUser,
    @Param('key') key: string,
    @Body() dto: ApplyTemplateDto,
  ): Promise<{ createdCount: number; tasks: Task[] }> {
    return this.templatesService.applyTemplate(user.userId, key, dto);
  }
}
