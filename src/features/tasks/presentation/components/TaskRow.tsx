import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable, {
  SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Trash2 } from 'lucide-react-native';
import {
  borderWidths,
  colors,
  iconTokens,
  opacities,
  radii,
  sizes,
  spacing,
  tabularNums,
  typography,
} from '@/core/theme';
import { Checkbox } from '@/core/ui';
import { formatTaskDueDate } from '@/core/utils/date';
import { Task, TaskPriority } from '@/features/tasks/domain/entities/Task';
import { isTaskOverdue } from '@/features/tasks/domain/services/taskFilterSort';

export interface TaskRowProps {
  task: Task;
  isFirst: boolean;
  isLast: boolean;
  onToggle: (taskId: string) => void;
  onPress: (taskId: string) => void;
  onDelete: (taskId: string) => void;
}

const PRIORITY_META: Record<TaskPriority, { label: string; color: string }> = {
  high: { label: 'High', color: colors.priorityHigh },
  medium: { label: 'Medium', color: colors.priorityMedium },
  low: { label: 'Low', color: colors.priorityLow },
};

export function TaskRow({
  task,
  isFirst,
  isLast,
  onToggle,
  onPress,
  onDelete,
}: TaskRowProps) {
  const swipeableRef = useRef<SwipeableMethods>(null);
  const overdue = isTaskOverdue(task);
  const priority = PRIORITY_META[task.priority];
  const dueDateLabel = formatTaskDueDate(task.dueDate);

  const handleDelete = () => {
    swipeableRef.current?.close();
    onDelete(task.id);
  };

  const renderRightActions = () => (
    <Pressable
      onPress={handleDelete}
      accessibilityRole="button"
      accessibilityLabel={`Delete ${task.title}`}
      style={({ pressed }) => [
        styles.deleteAction,
        pressed && styles.deleteActionPressed,
      ]}
    >
      <Trash2
        size={iconTokens.size}
        strokeWidth={iconTokens.strokeWidth}
        color={colors.onAccent}
      />
    </Pressable>
  );

  return (
    <View
      style={[
        styles.groupSlice,
        isFirst && styles.firstSlice,
        isLast && styles.lastSlice,
      ]}
    >
      <ReanimatedSwipeable
        ref={swipeableRef}
        friction={2}
        rightThreshold={sizes.swipeActionWidth / 2}
        overshootRight={false}
        renderRightActions={renderRightActions}
        onSwipeableOpen={handleDelete}
      >
        <View style={[styles.rowSurface, task.completed && styles.rowCompleted]}>
          <Checkbox
            checked={task.completed}
            onToggle={() => onToggle(task.id)}
            accessibilityLabel={
              task.completed
                ? `Mark ${task.title} incomplete`
                : `Mark ${task.title} complete`
            }
          />

          <Pressable
            onPress={() => onPress(task.id)}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${task.title}`}
            style={({ pressed }) => [styles.rowBody, pressed && styles.rowBodyPressed]}
          >
            <Text
              style={[styles.title, task.completed && styles.titleCompleted]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {task.title}
            </Text>

            <View style={styles.metaRow}>
              <Text
                style={[
                  styles.dueDate,
                  tabularNums,
                  overdue && styles.dueDateOverdue,
                  task.completed && styles.mutedCompletedText,
                ]}
                numberOfLines={1}
              >
                {dueDateLabel}
              </Text>

              <Text style={styles.separator}>·</Text>

              <View style={styles.priorityMeta}>
                <View
                  style={[
                    styles.priorityDot,
                    { backgroundColor: priority.color },
                    task.completed && styles.dotCompleted,
                  ]}
                />
                <Text
                  style={[
                    styles.priorityLabel,
                    task.completed && styles.mutedCompletedText,
                  ]}
                  numberOfLines={1}
                >
                  {priority.label}
                </Text>
              </View>
            </View>

            {task.description.length > 0 ? (
              <Text
                style={[styles.description, task.completed && styles.mutedCompletedText]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {task.description}
              </Text>
            ) : null}
          </Pressable>
        </View>
      </ReanimatedSwipeable>

      {!isLast ? <View style={styles.divider} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  groupSlice: {
    backgroundColor: colors.surface,
    borderLeftWidth: borderWidths.hairline,
    borderRightWidth: borderWidths.hairline,
    borderColor: colors.border,
  },
  firstSlice: {
    borderTopWidth: borderWidths.hairline,
    borderTopLeftRadius: radii.surface,
    borderTopRightRadius: radii.surface,
    overflow: 'hidden',
  },
  lastSlice: {
    borderBottomWidth: borderWidths.hairline,
    borderBottomLeftRadius: radii.surface,
    borderBottomRightRadius: radii.surface,
    overflow: 'hidden',
  },
  rowSurface: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    paddingVertical: spacing.xs,
    paddingRight: spacing.base,
    paddingLeft: spacing.xs,
  },
  rowCompleted: {
    backgroundColor: colors.surface,
  },
  rowBody: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.xs,
    gap: spacing.xs,
  },
  rowBodyPressed: {
    opacity: opacities.pressed,
  },
  title: {
    ...typography.bodyMedium,
    color: colors.ink,
  },
  titleCompleted: {
    color: colors.inkSubtle,
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dueDate: {
    ...typography.captionMedium,
    color: colors.inkMuted,
  },
  dueDateOverdue: {
    color: colors.danger,
  },
  separator: {
    ...typography.caption,
    color: colors.inkSubtle,
  },
  priorityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  priorityDot: {
    width: sizes.priorityDot,
    height: sizes.priorityDot,
    borderRadius: radii.pill,
  },
  dotCompleted: {
    opacity: opacities.disabled,
  },
  priorityLabel: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  description: {
    ...typography.caption,
    color: colors.inkMuted,
  },
  mutedCompletedText: {
    color: colors.inkSubtle,
  },
  divider: {
    height: borderWidths.hairline,
    backgroundColor: colors.border,
    marginLeft: spacing.touchTarget + spacing.xs,
  },
  deleteAction: {
    width: sizes.swipeActionWidth,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteActionPressed: {
    opacity: opacities.pressed,
  },
});
