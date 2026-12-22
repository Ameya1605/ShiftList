import React, { useEffect, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, User, WifiOff } from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  borderWidths,
  colors,
  iconTokens,
  opacities,
  radii,
  shadows,
  sizes,
  spacing,
  tabularNums,
  typography,
} from '@/core/theme';
import { Button, Snackbar } from '@/core/ui';
import { formatHeaderDate } from '@/core/utils/date';
import { useAuthStore } from '@/features/auth/presentation/store/useAuthStore';
import { Task, TaskSection } from '@/features/tasks/domain/entities/Task';
import {
  computeTaskSummary,
  filterSortAndGroupTasks,
  formatTaskSummaryLine,
  hasActiveFilters,
} from '@/features/tasks/domain/services/taskFilterSort';
import { EmptyState } from '../components/EmptyState';
import { FilterBar } from '../components/FilterBar';
import { ProfileSheet } from '../components/ProfileSheet';
import { TaskListSkeleton } from '../components/TaskListSkeleton';
import { TaskRow } from '../components/TaskRow';
import { useTaskStore } from '../store/useTaskStore';

export function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const user = useAuthStore((state) => state.user);
  const isSigningOut = useAuthStore((state) => state.isSubmitting);
  const signOut = useAuthStore((state) => state.signOut);

  const tasks = useTaskStore((state) => state.tasks);
  const filter = useTaskStore((state) => state.filter);
  const isInitialLoading = useTaskStore((state) => state.isInitialLoading);
  const loadError = useTaskStore((state) => state.loadError);
  const offlineNote = useTaskStore((state) => state.offlineNote);
  const mutationError = useTaskStore((state) => state.mutationError);
  const lastDeletedTask = useTaskStore((state) => state.lastDeletedTask);

  const subscribeForUser = useTaskStore((state) => state.subscribeForUser);
  const retrySync = useTaskStore((state) => state.retrySync);
  const setStatusFilter = useTaskStore((state) => state.setStatusFilter);
  const setPriorityFilter = useTaskStore((state) => state.setPriorityFilter);
  const clearFilters = useTaskStore((state) => state.clearFilters);
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const undoDelete = useTaskStore((state) => state.undoDelete);
  const dismissDeletedSnackbar = useTaskStore((state) => state.dismissDeletedSnackbar);
  const clearMutationError = useTaskStore((state) => state.clearMutationError);
  const resetForSignOut = useTaskStore((state) => state.resetForSignOut);

  useEffect(() => {
    if (!user?.uid) {
      return;
    }
    const unsubscribe = subscribeForUser(user.uid);
    return unsubscribe;
  }, [user?.uid, subscribeForUser]);

  const now = new Date();
  const headerDate = formatHeaderDate(now);
  const summaryLine = formatTaskSummaryLine(computeTaskSummary(tasks, now));
  const { filteredCount, sections } = filterSortAndGroupTasks(tasks, filter, now);
  const filtersActive = hasActiveFilters(filter);

  const handleOpenNewTask = () => {
    router.push('/(app)/task-form');
  };

  const handleEditTask = (taskId: string) => {
    router.push({ pathname: '/(app)/task-form', params: { id: taskId } });
  };

  const handleSignOut = async () => {
    setIsProfileOpen(false);
    resetForSignOut();
    await signOut();
  };

  const fabBottom = Math.max(insets.bottom, spacing.base) + spacing.sm;
  const snackbarBottom = fabBottom + sizes.fabHeight + spacing.md;
  const listBottomPadding = fabBottom + sizes.fabHeight + spacing.xxl;

  const listHeader = (
    <View style={styles.listHeader}>
      <FilterBar
        filter={filter}
        filteredCount={filteredCount}
        onStatusChange={setStatusFilter}
        onPriorityChange={setPriorityFilter}
        onClearFilters={clearFilters}
      />

      {offlineNote && !loadError ? (
        <View style={styles.offlineBanner}>
          <WifiOff
            size={iconTokens.size}
            strokeWidth={iconTokens.strokeWidth}
            color={colors.inkMuted}
          />
          <Text style={styles.offlineText}>{offlineNote}</Text>
          <Pressable
            onPress={retrySync}
            accessibilityRole="button"
            accessibilityLabel="Retry sync"
            style={({ pressed }) => [styles.offlineRetry, pressed && styles.pressed]}
          >
            <Text style={styles.offlineRetryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      {isInitialLoading ? <TaskListSkeleton /> : null}

      {!isInitialLoading && loadError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Could not load tasks.</Text>
          <Text style={styles.errorBody}>{loadError}</Text>
          <Button label="Retry" variant="secondary" onPress={retrySync} />
        </View>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.topHeader}>
          <View style={styles.titleBlock}>
            <Text style={[styles.dateLabel, tabularNums]}>{headerDate}</Text>
            <Text style={styles.title}>Tasks</Text>
            <Text style={[styles.summary, tabularNums]}>{summaryLine}</Text>
          </View>

          <Pressable
            onPress={() => setIsProfileOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Open account menu"
            style={({ pressed }) => [
              styles.profileButton,
              pressed && styles.profileButtonPressed,
            ]}
            testID="profile-button"
          >
            <User
              size={iconTokens.size}
              strokeWidth={iconTokens.strokeWidth}
              color={colors.ink}
            />
          </Pressable>
        </View>

        <SectionList<Task, TaskSection>
          sections={isInitialLoading || loadError ? [] : sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={
            !isInitialLoading && !loadError ? (
              <EmptyState hasFilters={filtersActive} onClearFilters={clearFilters} />
            ) : undefined
          }
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
          )}
          renderItem={({ item, index, section }) => (
            <TaskRow
              task={item}
              isFirst={index === 0}
              isLast={index === section.data.length - 1}
              onToggle={toggleTask}
              onPress={handleEditTask}
              onDelete={deleteTask}
            />
          )}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: listBottomPadding },
          ]}
        />

        <Pressable
          onPress={handleOpenNewTask}
          accessibilityRole="button"
          accessibilityLabel="New task"
          testID="new-task-fab"
          style={({ pressed }) => [
            styles.fab,
            { bottom: fabBottom },
            pressed && styles.fabPressed,
          ]}
        >
          <Plus
            size={iconTokens.size}
            strokeWidth={iconTokens.strokeWidth}
            color={colors.onAccent}
          />
          <Text style={styles.fabLabel}>New task</Text>
        </Pressable>

        <Snackbar
          visible={Boolean(mutationError)}
          message={mutationError ?? ''}
          onDismiss={clearMutationError}
          bottomOffset={snackbarBottom}
        />

        <Snackbar
          visible={!mutationError && Boolean(lastDeletedTask)}
          message="Task deleted"
          actionLabel="Undo"
          onAction={undoDelete}
          onDismiss={dismissDeletedSnackbar}
          bottomOffset={snackbarBottom}
        />

        <ProfileSheet
          visible={isProfileOpen}
          email={user?.email ?? ''}
          isSigningOut={isSigningOut}
          onClose={() => setIsProfileOpen(false)}
          onSignOut={handleSignOut}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: sizes.maxContentWidth,
    alignSelf: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  titleBlock: {
    flex: 1,
    gap: spacing.xxs,
  },
  dateLabel: {
    ...typography.captionMedium,
    color: colors.inkMuted,
  },
  title: {
    ...typography.display,
    color: colors.ink,
  },
  summary: {
    ...typography.labelRegular,
    color: colors.inkMuted,
    paddingTop: spacing.xxs,
  },
  profileButton: {
    width: spacing.touchTarget,
    height: spacing.touchTarget,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileButtonPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
  },
  listHeader: {
    gap: spacing.base,
    paddingBottom: spacing.sm,
  },
  sectionHeader: {
    paddingTop: spacing.base,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.inkMuted,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    minHeight: spacing.touchTarget,
  },
  offlineText: {
    flex: 1,
    ...typography.caption,
    color: colors.inkMuted,
    paddingVertical: spacing.sm,
  },
  offlineRetry: {
    minHeight: spacing.touchTarget,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },
  offlineRetryText: {
    ...typography.label,
    color: colors.accent,
  },
  pressed: {
    opacity: opacities.pressed,
  },
  errorContainer: {
    paddingVertical: spacing.xl,
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  errorTitle: {
    ...typography.title,
    color: colors.ink,
  },
  errorBody: {
    ...typography.body,
    color: colors.inkMuted,
    paddingBottom: spacing.xs,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    minHeight: sizes.fabHeight,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.base,
    paddingRight: spacing.lg,
    ...shadows.floating,
  },
  fabPressed: {
    backgroundColor: colors.accentPressed,
  },
  fabLabel: {
    ...typography.label,
    color: colors.onAccent,
  },
});
