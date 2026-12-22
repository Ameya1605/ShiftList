import React, { ComponentRef, useEffect, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  borderWidths,
  colors,
  opacities,
  radii,
  sizes,
  spacing,
  typography,
} from '@/core/theme';
import { Button, TextField } from '@/core/ui';
import { SignInFormValues, signInSchema } from '../schemas/authSchemas';
import { useAuthStore } from '../store/useAuthStore';

export function SignInScreen() {
  const signIn = useAuthStore((state) => state.signIn);
  const isSubmitting = useAuthStore((state) => state.isSubmitting);
  const errorMessage = useAuthStore((state) => state.errorMessage);
  const clearError = useAuthStore((state) => state.clearError);

  const passwordInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onSubmit',
  });

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  const onSubmit = async (values: SignInFormValues) => {
    await signIn(values.email, values.password);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.inner}>
            <View style={styles.header}>
              <Text style={styles.wordmark}>Shiftlist</Text>
              <Text style={styles.subtitle}>
                Keep your shift errands, drop-offs, and reminders in one calm list.
              </Text>
            </View>

            <View style={styles.form}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    label="Email"
                    value={value}
                    onChangeText={(text) => {
                      if (errorMessage) clearError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    error={errors.email?.message}
                    placeholder="name@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                    onSubmitEditing={() => passwordInputRef.current?.focus()}
                    testID="sign-in-email"
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    ref={passwordInputRef}
                    label="Password"
                    value={value}
                    onChangeText={(text) => {
                      if (errorMessage) clearError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    error={errors.password?.message}
                    placeholder="Enter your password"
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="password"
                    textContentType="password"
                    returnKeyType="done"
                    onSubmitEditing={() => {
                      void handleSubmit(onSubmit)();
                    }}
                    testID="sign-in-password"
                  />
                )}
              />

              {errorMessage ? (
                <View style={styles.errorBanner} accessibilityLiveRegion="polite">
                  <Text style={styles.errorBannerText}>{errorMessage}</Text>
                </View>
              ) : null}

              <Button
                label="Sign in"
                onPress={handleSubmit(onSubmit)}
                loading={isSubmitting}
                fullWidth
                testID="sign-in-submit"
              />
            </View>

            <View style={styles.footer}>
              <Link href="/(auth)/sign-up" asChild>
                <Pressable
                  accessibilityRole="link"
                  style={({ pressed }) => [styles.switchLink, pressed && styles.pressed]}
                >
                  <Text style={styles.switchLinkText}>
                    New to Shiftlist?{' '}
                    <Text style={styles.switchLinkAccent}>Create an account</Text>
                  </Text>
                </Pressable>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xl,
  },
  inner: {
    width: '100%',
    maxWidth: sizes.maxContentWidth,
    alignSelf: 'center',
    gap: spacing.xxl,
  },
  header: {
    gap: spacing.sm,
  },
  wordmark: {
    ...typography.display,
    color: colors.ink,
  },
  subtitle: {
    ...typography.body,
    color: colors.inkMuted,
  },
  form: {
    gap: spacing.base,
  },
  errorBanner: {
    backgroundColor: colors.dangerSurface,
    borderWidth: borderWidths.hairline,
    borderColor: colors.danger,
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  errorBannerText: {
    ...typography.labelRegular,
    color: colors.danger,
  },
  footer: {
    alignItems: 'flex-start',
  },
  switchLink: {
    minHeight: spacing.touchTarget,
    justifyContent: 'center',
  },
  pressed: {
    opacity: opacities.pressed,
  },
  switchLinkText: {
    ...typography.labelRegular,
    color: colors.inkMuted,
  },
  switchLinkAccent: {
    ...typography.label,
    color: colors.accent,
  },
});
