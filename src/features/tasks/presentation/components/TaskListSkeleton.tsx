import React from 'react';
import { StyleSheet, View } from 'react-native';
import { borderWidths, colors, radii, sizes, spacing } from '@/core/theme';
import { Skeleton } from '@/core/ui';

const PLACEHOLDER_ROWS = [0, 1, 2];

export function TaskListSkeleton() {
  return (
    <View style={styles.container}>
      <Skeleton
        width={sizes.skeletonWidthShort}
        height={sizes.skeletonLineSm}
        style={styles.sectionTitle}
      />

      <View style={styles.group}>
        {PLACEHOLDER_ROWS.map((row, index) => (
          <View key={row}>
            <View style={styles.row}>
              <Skeleton
                width={sizes.checkboxCircle}
                height={sizes.checkboxCircle}
                borderRadius={radii.pill}
              />
              <View style={styles.lines}>
                <Skeleton width={sizes.skeletonWidthLong} height={sizes.skeletonLineMd} />
                <Skeleton
                  width={sizes.skeletonWidthMedium}
                  height={sizes.skeletonLineSm}
                />
              </View>
            </View>
            {index < PLACEHOLDER_ROWS.length - 1 ? <View style={styles.divider} /> : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  sectionTitle: {
    marginLeft: spacing.xs,
  },
  group: {
    backgroundColor: colors.surface,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    borderRadius: radii.surface,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
  },
  lines: {
    flex: 1,
    gap: spacing.sm,
  },
  divider: {
    height: borderWidths.hairline,
    backgroundColor: colors.border,
    marginLeft: spacing.touchTarget + spacing.xs,
  },
});
