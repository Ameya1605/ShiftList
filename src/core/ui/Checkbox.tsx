import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import { Check } from 'lucide-react-native';
import {
  borderWidths,
  colors,
  iconTokens,
  opacities,
  radii,
  sizes,
  spacing,
} from '@/core/theme';

export interface CheckboxProps {
  checked: boolean;
  onToggle: () => void;
  accessibilityLabel: string;
  testID?: string;
}

const ANIMATION_DURATION_MS = 140;

export function Checkbox({
  checked,
  onToggle,
  accessibilityLabel,
  testID,
}: CheckboxProps) {
  const [progress] = useState(() => new Animated.Value(checked ? 1 : 0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: checked ? 1 : 0,
      duration: ANIMATION_DURATION_MS,
      useNativeDriver: false,
    }).start();
  }, [checked, progress]);

  const backgroundColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.surface, colors.accent],
  });

  const borderColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.inkSubtle, colors.accent],
  });

  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked }}
      testID={testID}
      style={({ pressed }) => [styles.touchTarget, pressed && styles.pressed]}
    >
      <Animated.View
        style={[
          styles.circle,
          {
            backgroundColor,
            borderColor,
          },
        ]}
      >
        {checked ? (
          <Check
            size={sizes.checkboxIcon}
            strokeWidth={iconTokens.strokeWidth}
            color={colors.onAccent}
          />
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touchTarget: {
    width: spacing.touchTarget,
    height: spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: opacities.pressed,
  },
  circle: {
    width: sizes.checkboxCircle,
    height: sizes.checkboxCircle,
    borderRadius: radii.pill,
    borderWidth: borderWidths.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
