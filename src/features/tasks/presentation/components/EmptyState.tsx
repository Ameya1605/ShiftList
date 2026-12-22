import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/core/theme';
import { Button } from '@/core/ui';

export interface EmptyStateProps {
  hasFilters: boolean;
  onClearFilters: () => void;
}

export function EmptyState({ hasFilters, onClearFilters }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {hasFilters
          ? 'Nothing matches these filters.'
          : 'No tasks yet. Add your first one.'}
      </Text>
      <Text style={styles.body}>
        {hasFilters
          ? 'Try clearing status or priority filters to view your full list.'
          : 'Track shift drop-offs, vehicle prep, or errands by due date.'}
      </Text>
      {hasFilters ? (
        <View style={styles.action}>
          <Button label="Clear filters" variant="secondary" onPress={onClearFilters} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xs,
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  title: {
    ...typography.title,
    color: colors.ink,
  },
  body: {
    ...typography.body,
    color: colors.inkMuted,
  },
  action: {
    paddingTop: spacing.sm,
  },
});
