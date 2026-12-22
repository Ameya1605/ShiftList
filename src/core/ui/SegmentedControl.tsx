import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  borderWidths,
  colors,
  hitSlops,
  opacities,
  radii,
  sizes,
  spacing,
  typography,
} from '@/core/theme';

export interface SegmentOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly dotColor?: string;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  return (
    <View
      style={styles.track}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            hitSlop={hitSlops.segment}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={option.label}
            style={({ pressed }) => [
              styles.segment,
              isSelected && styles.segmentSelected,
              pressed && !isSelected && styles.segmentPressed,
            ]}
          >
            <View style={styles.labelRow}>
              {option.dotColor ? (
                <View style={[styles.dot, { backgroundColor: option.dotColor }]} />
              ) : null}
              <Text
                style={[styles.label, isSelected && styles.labelSelected]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {option.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.control,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  segment: {
    flex: 1,
    minHeight: sizes.segmentMinHeight,
    borderRadius: radii.controlInner,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentSelected: {
    backgroundColor: colors.surface,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
  },
  segmentPressed: {
    opacity: opacities.pressed,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: sizes.priorityDot,
    height: sizes.priorityDot,
    borderRadius: radii.pill,
  },
  label: {
    ...typography.labelRegular,
    color: colors.inkMuted,
  },
  labelSelected: {
    ...typography.label,
    color: colors.ink,
  },
});
