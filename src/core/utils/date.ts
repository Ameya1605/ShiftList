import {
  format,
  isSameDay,
  isSameYear,
  isToday,
  isTomorrow,
  isYesterday,
  startOfDay,
} from 'date-fns';

export function normalizeToDayStart(date: Date): Date {
  return startOfDay(date);
}

export function formatHeaderDate(date: Date): string {
  return format(date, 'EEEE, MMM d');
}

export function formatTaskDueDate(
  dueDate: Date,
  referenceDate: Date = new Date(),
): string {
  const normalizedDue = startOfDay(dueDate);
  const normalizedRef = startOfDay(referenceDate);

  if (isSameDay(normalizedDue, normalizedRef) || isToday(normalizedDue)) {
    return 'Today';
  }
  if (isTomorrow(normalizedDue)) {
    return 'Tomorrow';
  }
  if (isYesterday(normalizedDue)) {
    return 'Yesterday';
  }
  if (isSameYear(normalizedDue, normalizedRef)) {
    return format(normalizedDue, 'MMM d');
  }
  return format(normalizedDue, 'MMM d, yyyy');
}

export function formatPickerDate(date: Date): string {
  return format(date, 'EEE, MMM d, yyyy');
}
