export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'done';
export type RepeatRule = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  totalXp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: PublicUser;
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  isDone: boolean;
  position: number;
}

export interface Task {
  id: string;
  userId: string;
  categoryId: string | null;
  category: Category | null;
  title: string;
  description: string | null;
  dueAt: string;
  priority: TaskPriority;
  status: TaskStatus;
  link: string | null;
  repeatRule: RepeatRule;
  reminderOffsets: number[];
  completedAt: string | null;
  xpAwarded: number;
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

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

export interface RoutineTemplateItem {
  id: string;
  title: string;
  description: string;
  defaultTime: string;
  repeatRule: RepeatRule;
  priority: TaskPriority;
  mondayOnly?: boolean;
}

export interface RoutineTemplate {
  key: 'programmer' | 'mahasiswa' | 'kantor';
  name: string;
  roleLabel: string;
  description: string;
  defaultCategoryName: string;
  accentColor: string;
  items: RoutineTemplateItem[];
}
