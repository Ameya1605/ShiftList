import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/core/theme';
import { BottomSheet, Button } from '@/core/ui';

export interface ProfileSheetProps {
  visible: boolean;
  email: string;
  isSigningOut: boolean;
  onClose: () => void;
  onSignOut: () => void;
}

export function ProfileSheet({
  visible,
  email,
  isSigningOut,
  onClose,
  onSignOut,
}: ProfileSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} accessibilityLabel="Account options">
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Account</Text>
          <Text style={styles.email} numberOfLines={1} ellipsizeMode="middle">
            {email}
          </Text>
        </View>

        <Button
          label="Sign out"
          variant="secondary"
          loading={isSigningOut}
          onPress={onSignOut}
          fullWidth
          testID="sign-out-button"
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    ...typography.title,
    color: colors.ink,
  },
  email: {
    ...typography.body,
    color: colors.inkMuted,
  },
});
