import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  colors,
  hitSlops,
  opacities,
  spacing,
  tabularNums,
  typography,
} from '@/core/theme';
import { Chip, SegmentedControl, SegmentOption } from '@/core/ui';
import {
  TaskFilter,
  TaskPriorityFilter,
  TaskStatusFilter,
} from '@/features/tasks/domain/entities/Task';
import { hasActiveFilters } from '@/features/tasks/domain/services/taskFilterSort';

export interface FilterBarProps {
  filter: TaskFilter;
  filteredCount: number;
  onStatusChange: (status: TaskStatusFilter) => void;
  onPriorityChange: (priority: TaskPriorityFilter) => void;
  onClearFilters: () => void;
}

const STATUS_OPTIONS: readonly SegmentOption<TaskStatusFilter>[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'done', label: 'Done' },
];

const PRIORITY_OPTIONS: readonly {
  value: TaskPriorityFilter;
  label: string;
  dotColor?: string;
}[] = [
  { value: 'any', label: 'Any priority' },
  { value: 'high', label: 'High', dotColor: colors.priorityHigh },
  { value: 'medium', label: 'Medium', dotColor: colors.priorityMedium },
  { value: 'low', label: 'Low', dotColor: colors.priorityLow },
];

export function FilterBar({
  filter,
  filteredCount,
  onStatusChange,
  onPriorityChange,
  onClearFilters,
}: FilterBarProps) {
  const filtersActive = hasActiveFilters(filter);
  const countLabel = filteredCount === 1 ? '1 result' : `${filteredCount} results`;

  return (
    <View style={styles.container}>
      <SegmentedControl
        options={STATUS_OPTIONS}
        value={filter.status}
        onChange={onStatusChange}
        accessibilityLabel="Filter tasks by status"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsContent}
      >
        {PRIORITY_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            dotColor={option.dotColor}
            selected={filter.priority === option.value}
            onPress={() => onPriorityChange(option.value)}
            accessibilityLabel={`Filter by ${option.label}`}
          />
        ))}
      </ScrollView>

      {filtersActive ? (
        <View style={styles.activeMetaRow}>
          <Text style={[styles.countText, tabularNums]}>{countLabel}</Text>
          <Pressable
            onPress={onClearFilters}
            hitSlop={hitSlops.compact}
            accessibilityRole="button"
            accessibilityLabel="Clear filters"
            style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
          >
            <Text style={styles.clearText}>Clear filters</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  chipsContent: {
    gap: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  activeMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: spacing.touchTarget,
  },
  countText: {
    ...typography.captionMedium,
    color: colors.inkMuted,
  },
  clearButton: {
    minHeight: spacing.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  clearText: {
    ...typography.label,
    color: colors.accent,
  },
});
