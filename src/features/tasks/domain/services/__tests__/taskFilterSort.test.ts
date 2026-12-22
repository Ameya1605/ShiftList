import { Task, TaskFilter } from '../../entities/Task';
import {
  classifyTaskSection,
  computeTaskSummary,
  DEFAULT_TASK_FILTER,
  filterSortAndGroupTasks,
  filterTasks,
  formatTaskSummaryLine,
  groupTasksBySection,
  hasActiveFilters,
  isTaskOverdue,
  sortTasksByDueDateAsc,
} from '../taskFilterSort';

function makeTask(overrides: Partial<Task> & { id: string; dueDate: Date }): Task {
  const { id, dueDate, ...rest } = overrides;
  return {
    id,
    title: `Task ${id}`,
    description: '',
    dueDate,
    priority: 'medium',
    completed: false,
    createdAt: new Date(2026, 11, 1, 9, 0),
    updatedAt: new Date(2026, 11, 1, 9, 0),
    ...rest,
  };
}

describe('taskFilterSort', () => {
  const now = new Date(2026, 11, 22, 14, 30); // Dec 22, 2026 14:30
  const yesterday = new Date(2026, 11, 21, 9, 0);
  const twoDaysAgo = new Date(2026, 11, 20, 9, 0);
  const todayMorning = new Date(2026, 11, 22, 8, 0);
  const tomorrow = new Date(2026, 11, 23, 11, 0);
  const nextWeek = new Date(2026, 11, 29, 10, 0);

  describe('filterTasks', () => {
    const tasks: Task[] = [
      makeTask({ id: '1', dueDate: todayMorning, priority: 'high', completed: false }),
      makeTask({ id: '2', dueDate: todayMorning, priority: 'low', completed: true }),
      makeTask({ id: '3', dueDate: tomorrow, priority: 'high', completed: true }),
      makeTask({ id: '4', dueDate: nextWeek, priority: 'medium', completed: false }),
    ];

    it('returns all tasks with default filter', () => {
      expect(filterTasks(tasks, DEFAULT_TASK_FILTER)).toHaveLength(4);
      expect(hasActiveFilters(DEFAULT_TASK_FILTER)).toBe(false);
    });

    it('filters by active and done status', () => {
      expect(
        filterTasks(tasks, { status: 'active', priority: 'any' }).map((t) => t.id),
      ).toEqual(['1', '4']);
      expect(
        filterTasks(tasks, { status: 'done', priority: 'any' }).map((t) => t.id),
      ).toEqual(['2', '3']);
    });

    it('combines status and priority filters', () => {
      const filter: TaskFilter = { status: 'done', priority: 'high' };
      expect(hasActiveFilters(filter)).toBe(true);
      expect(filterTasks(tasks, filter).map((t) => t.id)).toEqual(['3']);
    });
  });

  describe('sortTasksByDueDateAsc', () => {
    it('sorts earliest due dates first without mutating input', () => {
      const tasks: Task[] = [
        makeTask({ id: 'later', dueDate: nextWeek }),
        makeTask({ id: 'overdue', dueDate: twoDaysAgo }),
        makeTask({ id: 'today', dueDate: todayMorning }),
        makeTask({ id: 'tomorrow', dueDate: tomorrow }),
      ];

      const sorted = sortTasksByDueDateAsc(tasks);
      expect(sorted.map((t) => t.id)).toEqual(['overdue', 'today', 'tomorrow', 'later']);
      expect(tasks.map((t) => t.id)).toEqual(['later', 'overdue', 'today', 'tomorrow']);
    });

    it('breaks ties by createdAt ascending then id', () => {
      const tasks: Task[] = [
        makeTask({
          id: 'b',
          dueDate: todayMorning,
          createdAt: new Date(2026, 11, 20, 12, 0),
        }),
        makeTask({
          id: 'a',
          dueDate: todayMorning,
          createdAt: new Date(2026, 11, 20, 10, 0),
        }),
      ];
      expect(sortTasksByDueDateAsc(tasks).map((t) => t.id)).toEqual(['a', 'b']);
    });
  });

  describe('classifyTaskSection and groupTasksBySection', () => {
    it('classifies overdue, today, tomorrow, and later by calendar day', () => {
      expect(classifyTaskSection(yesterday, now)).toBe('overdue');
      expect(classifyTaskSection(todayMorning, now)).toBe('today');
      expect(classifyTaskSection(tomorrow, now)).toBe('tomorrow');
      expect(classifyTaskSection(nextWeek, now)).toBe('later');
    });

    it('marks only incomplete past-day tasks as overdue', () => {
      expect(
        isTaskOverdue(makeTask({ id: '1', dueDate: yesterday, completed: false }), now),
      ).toBe(true);
      expect(
        isTaskOverdue(makeTask({ id: '2', dueDate: yesterday, completed: true }), now),
      ).toBe(false);
      expect(
        isTaskOverdue(
          makeTask({ id: '3', dueDate: todayMorning, completed: false }),
          now,
        ),
      ).toBe(false);
    });

    it('keeps completed tasks inside their corresponding date sections and omits empty groups', () => {
      const tasks: Task[] = [
        makeTask({ id: 'done-yesterday', dueDate: yesterday, completed: true }),
        makeTask({ id: 'later', dueDate: nextWeek, completed: false }),
      ];

      const sections = groupTasksBySection(tasks, now);
      expect(sections.map((s) => s.title)).toEqual(['Overdue', 'Later']);
      expect(sections[0]?.data.map((t) => t.id)).toEqual(['done-yesterday']);
      expect(sections[1]?.data.map((t) => t.id)).toEqual(['later']);
    });

    it('filters, sorts, and groups together', () => {
      const tasks: Task[] = [
        makeTask({ id: '1', dueDate: nextWeek, priority: 'high', completed: false }),
        makeTask({ id: '2', dueDate: twoDaysAgo, priority: 'high', completed: false }),
        makeTask({ id: '3', dueDate: yesterday, priority: 'low', completed: false }),
        makeTask({ id: '4', dueDate: todayMorning, priority: 'high', completed: true }),
      ];

      const result = filterSortAndGroupTasks(
        tasks,
        { status: 'active', priority: 'high' },
        now,
      );

      expect(result.filteredCount).toBe(2);
      expect(result.sections.map((s) => s.key)).toEqual(['overdue', 'later']);
      expect(result.sections[0]?.data.map((t) => t.id)).toEqual(['2']);
      expect(result.sections[1]?.data.map((t) => t.id)).toEqual(['1']);
    });
  });

  describe('computeTaskSummary and formatTaskSummaryLine', () => {
    it('computes overdue and today counts from active tasks only', () => {
      const tasks: Task[] = [
        makeTask({ id: '1', dueDate: twoDaysAgo, completed: false }),
        makeTask({ id: '2', dueDate: yesterday, completed: false }),
        makeTask({ id: '3', dueDate: yesterday, completed: true }),
        makeTask({ id: '4', dueDate: todayMorning, completed: false }),
        makeTask({ id: '5', dueDate: todayMorning, completed: false }),
        makeTask({ id: '6', dueDate: todayMorning, completed: false }),
      ];

      const summary = computeTaskSummary(tasks, now);
      expect(summary).toEqual({
        overdueCount: 2,
        dueTodayCount: 3,
        activeCount: 5,
        totalCount: 6,
      });
      expect(formatTaskSummaryLine(summary)).toBe('2 overdue · 3 due today');
    });

    it('handles empty, all-completed, and upcoming-only states', () => {
      expect(formatTaskSummaryLine(computeTaskSummary([], now))).toBe(
        'No tasks scheduled',
      );
      expect(
        formatTaskSummaryLine(
          computeTaskSummary(
            [makeTask({ id: '1', dueDate: todayMorning, completed: true })],
            now,
          ),
        ),
      ).toBe('All tasks completed');
      expect(
        formatTaskSummaryLine(
          computeTaskSummary(
            [makeTask({ id: '1', dueDate: tomorrow, completed: false })],
            now,
          ),
        ),
      ).toBe('1 upcoming');
    });
  });
});
