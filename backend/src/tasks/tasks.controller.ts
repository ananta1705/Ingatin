import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { QueryTasksDto } from './dto/query-tasks.dto.js';
import { CreateSubtaskDto, UpdateSubtaskDto } from './dto/subtask.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import type { Subtask } from './subtask.entity.js';
import type { Task } from './task.entity.js';
import {
  type CompleteTaskResult,
  type TaskListResult,
  type TaskStatsResult,
  type TaskSummaryResult,
  TasksService,
} from './tasks.service.js';

@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: QueryTasksDto,
  ): Promise<TaskListResult> {
    return this.tasksService.findAll(user.userId, query);
  }

  // Deklarasikan route statis /summary dan /stats sebelum :id agar tidak tertangkap ParseUUIDPipe
  @Get('summary')
  getSummary(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<TaskSummaryResult> {
    return this.tasksService.getSummary(user.userId);
  }

  @Get('stats')
  getStats(@CurrentUser() user: AuthenticatedUser): Promise<TaskStatsResult> {
    return this.tasksService.getStats(user.userId);
  }

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTaskDto,
  ): Promise<Task> {
    return this.tasksService.create(user.userId, dto);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Task> {
    return this.tasksService.findOneOwned(user.userId, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<Task> {
    return this.tasksService.update(user.userId, id, dto);
  }

  @Patch(':id/complete')
  complete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CompleteTaskResult> {
    return this.tasksService.complete(user.userId, id);
  }

  @Patch(':id/snooze')
  snooze(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Task> {
    return this.tasksService.snooze(user.userId, id);
  }

  @Delete(':id')
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ deleted: true }> {
    return this.tasksService.remove(user.userId, id);
  }

  @Post(':id/subtasks')
  addSubtask(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateSubtaskDto,
  ): Promise<Subtask> {
    return this.tasksService.addSubtask(user.userId, id, dto);
  }

  @Patch(':id/subtasks/:subtaskId')
  updateSubtask(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('subtaskId', ParseUUIDPipe) subtaskId: string,
    @Body() dto: UpdateSubtaskDto,
  ): Promise<Subtask> {
    return this.tasksService.updateSubtask(user.userId, id, subtaskId, dto);
  }

  @Delete(':id/subtasks/:subtaskId')
  removeSubtask(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('subtaskId', ParseUUIDPipe) subtaskId: string,
  ): Promise<{ deleted: true }> {
    return this.tasksService.removeSubtask(user.userId, id, subtaskId);
  }
}
