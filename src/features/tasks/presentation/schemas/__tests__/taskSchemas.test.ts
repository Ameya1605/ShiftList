import {
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  taskFormSchema,
} from '../taskSchemas';

describe('taskFormSchema', () => {
  it('accepts valid task input with optional empty description', () => {
    const parsed = taskFormSchema.safeParse({
      title: 'Deliver catering order to Elm St',
      description: '',
      dueDate: new Date(2026, 11, 22),
      priority: 'high',
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects empty or whitespace-only titles', () => {
    const parsed = taskFormSchema.safeParse({
      title: '   ',
      description: '',
      dueDate: new Date(2026, 11, 22),
      priority: 'low',
    });
    expect(parsed.success).toBe(false);
  });

  it('enforces max lengths on title and description', () => {
    const longTitle = 'a'.repeat(TASK_TITLE_MAX_LENGTH + 1);
    const longDescription = 'b'.repeat(TASK_DESCRIPTION_MAX_LENGTH + 1);

    const titleResult = taskFormSchema.safeParse({
      title: longTitle,
      description: '',
      dueDate: new Date(2026, 11, 22),
      priority: 'medium',
    });
    expect(titleResult.success).toBe(false);

    const descResult = taskFormSchema.safeParse({
      title: 'Valid title',
      description: longDescription,
      dueDate: new Date(2026, 11, 22),
      priority: 'medium',
    });
    expect(descResult.success).toBe(false);
  });

  it('rejects invalid priority or missing date', () => {
    const result = taskFormSchema.safeParse({
      title: 'Check mileage log',
      description: '',
      dueDate: 'not-a-date',
      priority: 'urgent',
    });
    expect(result.success).toBe(false);
  });
});
