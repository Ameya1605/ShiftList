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

export interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  dotColor?: string;
  accessibilityLabel?: string;
}

export function Chip({
  label,
  selected,
  onPress,
  dotColor,
  accessibilityLabel,
}: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={hitSlops.chip}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.chipSelected : styles.chipUnselected,
        pressed && styles.pressed,
      ]}
    >
      {dotColor ? (
        <View
          style={[
            styles.dot,
            { backgroundColor: selected ? colors.onAccent : dotColor },
          ]}
        />
      ) : null}
      <Text
        style={[styles.label, selected ? styles.labelSelected : styles.labelUnselected]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: sizes.chipMinHeight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: borderWidths.hairline,
    gap: spacing.xs,
  },
  chipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipUnselected: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  dot: {
    width: sizes.priorityDot,
    height: sizes.priorityDot,
    borderRadius: radii.pill,
  },
  label: {
    ...typography.label,
  },
  labelSelected: {
    color: colors.onAccent,
  },
  labelUnselected: {
    color: colors.inkMuted,
  },
});
