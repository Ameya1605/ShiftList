import { addDays, isBefore, isSameDay, startOfDay } from 'date-fns';
import {
  Task,
  TaskFilter,
  TaskSection,
  TaskSectionKey,
  TaskSummary,
} from '../entities/Task';

export const DEFAULT_TASK_FILTER: TaskFilter = {
  status: 'all',
  priority: 'any',
};

const SECTION_ORDER: readonly { key: TaskSectionKey; title: string }[] = [
  { key: 'overdue', title: 'Overdue' },
  { key: 'today', title: 'Today' },
  { key: 'tomorrow', title: 'Tomorrow' },
  { key: 'later', title: 'Later' },
];

export function hasActiveFilters(filter: TaskFilter): boolean {
  return filter.status !== 'all' || filter.priority !== 'any';
}

export function filterTasks(
  tasks: readonly Task[],
  filter: TaskFilter,
): Task[] {
  return tasks.filter((task) => {
    if (filter.status === 'active' && task.completed) {
      return false;
    }
    if (filter.status === 'done' && !task.completed) {
      return false;
    }
    if (filter.priority !== 'any' && task.priority !== filter.priority) {
      return false;
    }
    return true;
  });
}

export function sortTasksByDueDateAsc(tasks: readonly Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const dayDiff = startOfDay(a.dueDate).getTime() - startOfDay(b.dueDate).getTime();
    if (dayDiff !== 0) {
      return dayDiff;
    }
    const timeDiff = a.dueDate.getTime() - b.dueDate.getTime();
    if (timeDiff !== 0) {
      return timeDiff;
    }
    const createdDiff = a.createdAt.getTime() - b.createdAt.getTime();
    if (createdDiff !== 0) {
      return createdDiff;
    }
    return a.id.localeCompare(b.id);
  });
}

export function classifyTaskSection(
  dueDate: Date,
  now: Date = new Date(),
): TaskSectionKey {
  const todayStart = startOfDay(now);
  const tomorrowStart = addDays(todayStart, 1);
  const taskDay = startOfDay(dueDate);

  if (isBefore(taskDay, todayStart)) {
    return 'overdue';
  }
  if (isSameDay(taskDay, todayStart)) {
    return 'today';
  }
  if (isSameDay(taskDay, tomorrowStart)) {
    return 'tomorrow';
  }
  return 'later';
}

export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (task.completed) {
    return false;
  }
  return isBefore(startOfDay(task.dueDate), startOfDay(now));
}

export function groupTasksBySection(
  tasks: readonly Task[],
  now: Date = new Date(),
): TaskSection[] {
  const sorted = sortTasksByDueDateAsc(tasks);
  const buckets: Record<TaskSectionKey, Task[]> = {
    overdue: [],
    today: [],
    tomorrow: [],
    later: [],
  };

  for (const task of sorted) {
    const key = classifyTaskSection(task.dueDate, now);
    buckets[key].push(task);
  }

  return SECTION_ORDER.filter((section) => buckets[section.key].length > 0).map(
    (section) => ({
      key: section.key,
      title: section.title,
      data: buckets[section.key],
    }),
  );
}

export function filterSortAndGroupTasks(
  tasks: readonly Task[],
  filter: TaskFilter,
  now: Date = new Date(),
): { filteredCount: number; sections: TaskSection[] } {
  const filtered = filterTasks(tasks, filter);
  const sections = groupTasksBySection(filtered, now);
  return {
    filteredCount: filtered.length,
    sections,
  };
}

export function computeTaskSummary(
  tasks: readonly Task[],
  now: Date = new Date(),
): TaskSummary {
  let overdueCount = 0;
  let dueTodayCount = 0;
  let activeCount = 0;

  for (const task of tasks) {
    if (task.completed) {
      continue;
    }
    activeCount += 1;
    const section = classifyTaskSection(task.dueDate, now);
    if (section === 'overdue') {
      overdueCount += 1;
    } else if (section === 'today') {
      dueTodayCount += 1;
    }
  }

  return {
    overdueCount,
    dueTodayCount,
    activeCount,
    totalCount: tasks.length,
  };
}

export function formatTaskSummaryLine(summary: TaskSummary): string {
  if (summary.totalCount === 0) {
    return 'No tasks scheduled';
  }
  if (summary.activeCount === 0) {
    return 'All tasks completed';
  }

  const parts: string[] = [];
  if (summary.overdueCount > 0) {
    parts.push(`${summary.overdueCount} overdue`);
  }
  if (summary.dueTodayCount > 0) {
    parts.push(`${summary.dueTodayCount} due today`);
  }
  if (parts.length === 0) {
    parts.push(`${summary.activeCount} upcoming`);
  }
  return parts.join(' · ');
}
