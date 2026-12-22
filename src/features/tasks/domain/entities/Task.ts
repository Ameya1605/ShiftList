export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskStatusFilter = 'all' | 'active' | 'done';

export type TaskPriorityFilter = 'any' | TaskPriority;

export type TaskSectionKey = 'overdue' | 'today' | 'tomorrow' | 'later';

export interface TaskFilter {
  readonly status: TaskStatusFilter;
  readonly priority: TaskPriorityFilter;
}

export interface Task {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly dueDate: Date;
  readonly priority: TaskPriority;
  readonly completed: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface CreateTaskInput {
  readonly title: string;
  readonly description: string;
  readonly dueDate: Date;
  readonly priority: TaskPriority;
}

export interface UpdateTaskInput {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly dueDate: Date;
  readonly priority: TaskPriority;
}

export interface TaskSection {
  readonly key: TaskSectionKey;
  readonly title: string;
  readonly data: readonly Task[];
}

export interface TaskSummary {
  readonly overdueCount: number;
  readonly dueTodayCount: number;
  readonly activeCount: number;
  readonly totalCount: number;
}
