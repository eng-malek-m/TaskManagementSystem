export enum TaskStatus {
  ToDo = 0,
  InProgress = 1,
  InReview = 2,
  Done = 3,
  Cancelled = 4
}

export enum TaskPriority {
  Low = 0,
  Medium = 1,
  High = 2,
  Critical = 3
}

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: 'Admin' | 'Manager' | 'User';
  isActive: boolean;
}

export interface TaskSummary {
  id: number;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: User;
  assignedTo?: User;
  parentTaskId?: number;
  subTasks: TaskSummary[];
  tags?: string;
  estimatedHours?: number;
  actualHours?: number;
  isOverdue: boolean;
}

export interface TaskStatistics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  completionRate: number;
  tasksByPriority: Record<string, number>;
  tasksByStatus: Record<string, number>;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate?: string;
  assignedToId?: number;
  parentTaskId?: number;
  tags?: string;
  estimatedHours?: number;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  assignedToId?: number;
  tags?: string;
  estimatedHours?: number;
  actualHours?: number;
}

export interface TaskFilterRequest {
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedToId?: number;
  dueDateFrom?: string;
  dueDateTo?: string;
  searchTerm?: string;
  isOverdue?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
  expiresAt: string;
}
