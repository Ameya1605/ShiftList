import React, { ComponentRef, forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import {
  borderWidths,
  colors,
  iconTokens,
  radii,
  sizes,
  spacing,
  typography,
} from '@/core/theme';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  helperText?: string;
  showCharacterCount?: boolean;
  testID?: string;
}

export const TextField = forwardRef<ComponentRef<typeof TextInput>, TextFieldProps>(
  function TextField(
    {
      label,
      error,
      helperText,
      showCharacterCount = false,
      secureTextEntry = false,
      multiline = false,
      maxLength,
      value,
      onFocus,
      onBlur,
      testID,
      ...rest
    },
    ref,
  ) {
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const hasError = Boolean(error);
    const effectiveSecure = secureTextEntry && !isPasswordVisible;

    return (
      <View style={styles.container}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {showCharacterCount && typeof maxLength === 'number' ? (
            <Text style={styles.counter}>
              {(value ?? '').length}/{maxLength}
            </Text>
          ) : null}
        </View>

        <View
          style={[
            styles.inputWrapper,
            multiline && styles.inputWrapperMultiline,
            isFocused && styles.inputWrapperFocused,
            hasError && styles.inputWrapperError,
          ]}
        >
          <TextInput
            ref={ref}
            value={value}
            maxLength={maxLength}
            multiline={multiline}
            secureTextEntry={effectiveSecure}
            placeholderTextColor={colors.inkSubtle}
            selectionColor={colors.accent}
            textAlignVertical={multiline ? 'top' : 'center'}
            testID={testID}
            onFocus={(event) => {
              setIsFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setIsFocused(false);
              onBlur?.(event);
            }}
            style={[styles.input, multiline && styles.inputMultiline]}
            {...rest}
          />

          {secureTextEntry ? (
            <Pressable
              onPress={() => setIsPasswordVisible((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
              style={styles.toggleButton}
            >
              {isPasswordVisible ? (
                <EyeOff
                  size={iconTokens.size}
                  strokeWidth={iconTokens.strokeWidth}
                  color={colors.inkMuted}
                />
              ) : (
                <Eye
                  size={iconTokens.size}
                  strokeWidth={iconTokens.strokeWidth}
                  color={colors.inkMuted}
                />
              )}
            </Pressable>
          ) : null}
        </View>

        {hasError ? (
          <Text style={styles.errorText} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : helperText ? (
          <Text style={styles.helperText}>{helperText}</Text>
        ) : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    ...typography.label,
    color: colors.ink,
  },
  counter: {
    ...typography.caption,
    color: colors.inkSubtle,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: spacing.touchTarget,
    backgroundColor: colors.surface,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
  },
  inputWrapperMultiline: {
    minHeight: sizes.multilineMinHeight,
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    paddingRight: spacing.md,
  },
  inputWrapperFocused: {
    borderColor: colors.accent,
  },
  inputWrapperError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.ink,
    paddingVertical: spacing.sm,
  },
  inputMultiline: {
    minHeight: sizes.multilineMinHeight - spacing.xl,
    paddingVertical: spacing.none,
  },
  toggleButton: {
    width: spacing.touchTarget,
    height: spacing.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
  helperText: {
    ...typography.caption,
    color: colors.inkMuted,
  },
});
