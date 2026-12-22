import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  colors,
  opacities,
  radii,
  shadows,
  spacing,
  typography,
} from '@/core/theme';

export interface SnackbarProps {
  visible: boolean;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  durationMs?: number;
  bottomOffset?: number;
}

const DEFAULT_DURATION_MS = 4500;

export function Snackbar({
  visible,
  message,
  actionLabel,
  onAction,
  onDismiss,
  durationMs = DEFAULT_DURATION_MS,
  bottomOffset = spacing.base,
}: SnackbarProps) {
  useEffect(() => {
    if (!visible) {
      return;
    }
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [visible, message, durationMs, onDismiss]);

  if (!visible) {
    return null;
  }

  return (
    <View
      style={[styles.wrapper, { bottom: bottomOffset }]}
      pointerEvents="box-none"
    >
      <View style={styles.container} accessibilityLiveRegion="polite">
        <Text style={styles.message} numberOfLines={2}>
          {message}
        </Text>
        {actionLabel && onAction ? (
          <Pressable
            onPress={() => {
              onAction();
              onDismiss();
            }}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.actionPressed,
            ]}
          >
            <Text style={styles.actionText}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: spacing.base,
    right: spacing.base,
    zIndex: 20,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.ink,
    borderRadius: radii.control,
    paddingLeft: spacing.base,
    paddingRight: spacing.xs,
    minHeight: spacing.touchTarget,
    gap: spacing.sm,
    ...shadows.floating,
  },
  message: {
    flex: 1,
    ...typography.labelRegular,
    color: colors.onAccent,
    paddingVertical: spacing.sm,
  },
  actionButton: {
    minHeight: spacing.touchTarget,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionPressed: {
    opacity: opacities.pressed,
  },
  actionText: {
    ...typography.label,
    color: colors.surface,
  },
});
