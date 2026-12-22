import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { zodResolver } from '@hookform/resolvers/zod';
import { addDays } from 'date-fns';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, X } from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  borderWidths,
  colors,
  iconTokens,
  opacities,
  radii,
  sizes,
  spacing,
  tabularNums,
  typography,
} from '@/core/theme';
import { Button, SegmentedControl, SegmentOption, TextField } from '@/core/ui';
import { formatPickerDate, normalizeToDayStart } from '@/core/utils/date';
import { TaskPriority } from '@/features/tasks/domain/entities/Task';
import {
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  taskFormSchema,
  TaskFormValues,
} from '../schemas/taskSchemas';
import { useTaskStore } from '../store/useTaskStore';

const PRIORITY_OPTIONS: readonly SegmentOption<TaskPriority>[] = [
  { value: 'low', label: 'Low', dotColor: colors.priorityLow },
  { value: 'medium', label: 'Medium', dotColor: colors.priorityMedium },
  { value: 'high', label: 'High', dotColor: colors.priorityHigh },
];

export function TaskFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const taskId = typeof params.id === 'string' ? params.id : undefined;

  const existingTask = useTaskStore((state) =>
    taskId ? state.tasks.find((item) => item.id === taskId) : undefined,
  );
  const createTask = useTaskStore((state) => state.createTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);

  const isEditing = Boolean(existingTask);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: existingTask?.title ?? '',
      description: existingTask?.description ?? '',
      dueDate: existingTask?.dueDate ?? normalizeToDayStart(new Date()),
      priority: existingTask?.priority ?? 'medium',
    },
    mode: 'onChange',
  });

  const watchedValues = useWatch({ control });
  const isFormValid = taskFormSchema.safeParse(watchedValues).success;

  const handleClose = () => {
    router.back();
  };

  const handleSave = async (values: TaskFormValues) => {
    if (isSaving) {
      return;
    }
    setIsSaving(true);
    setSubmitError(null);

    const result = existingTask
      ? await updateTask({
          id: existingTask.id,
          title: values.title,
          description: values.description,
          dueDate: values.dueDate,
          priority: values.priority,
        })
      : await createTask({
          title: values.title,
          description: values.description,
          dueDate: values.dueDate,
          priority: values.priority,
        });

    setIsSaving(false);

    if (!result.ok) {
      setSubmitError(result.error.message);
      return;
    }

    router.back();
  };

  const handleConfirmDelete = () => {
    if (!existingTask) {
      return;
    }
    Alert.alert('Delete task?', 'This task will be removed from your list.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void deleteTask(existingTask.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <Pressable
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Close task form"
            style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
            testID="task-form-close"
          >
            <X
              size={iconTokens.size}
              strokeWidth={iconTokens.strokeWidth}
              color={colors.ink}
            />
          </Pressable>

          <Text style={styles.headerTitle}>{isEditing ? 'Edit task' : 'New task'}</Text>

          <Button
            label="Save"
            variant="primary"
            loading={isSaving}
            disabled={!isFormValid || isSaving}
            onPress={handleSubmit(handleSave)}
            testID="task-form-save"
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.form}>
            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Title"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.title?.message}
                  maxLength={TASK_TITLE_MAX_LENGTH}
                  showCharacterCount
                  placeholder="Pick up catering order on 4th St"
                  autoFocus={!isEditing}
                  returnKeyType="next"
                  testID="task-title-input"
                />
              )}
            />

            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label="Description (optional)"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.description?.message}
                  maxLength={TASK_DESCRIPTION_MAX_LENGTH}
                  showCharacterCount
                  multiline
                  placeholder="Gate code, contact name, or shift notes"
                  testID="task-description-input"
                />
              )}
            />

            <Controller
              control={control}
              name="dueDate"
              render={({ field: { onChange, value } }) => (
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Due date</Text>
                  <Pressable
                    onPress={() => setShowDatePicker((prev) => !prev)}
                    accessibilityRole="button"
                    accessibilityLabel={`Due date ${formatPickerDate(value)}`}
                    style={({ pressed }) => [
                      styles.dateField,
                      pressed && styles.dateFieldPressed,
                    ]}
                    testID="task-due-date-button"
                  >
                    <Text style={[styles.dateValue, tabularNums]}>
                      {formatPickerDate(value)}
                    </Text>
                    <Calendar
                      size={iconTokens.size}
                      strokeWidth={iconTokens.strokeWidth}
                      color={colors.inkMuted}
                    />
                  </Pressable>

                  {errors.dueDate?.message ? (
                    <Text style={styles.errorText}>{errors.dueDate.message}</Text>
                  ) : null}

                  {showDatePicker && Platform.OS !== 'web' ? (
                    <View style={styles.pickerContainer}>
                      <DateTimePicker
                        value={value}
                        mode="date"
                        accentColor={colors.accent}
                        display={Platform.OS === 'ios' ? 'inline' : 'default'}
                        onChange={(event: DateTimePickerEvent, selectedDate?: Date) => {
                          if (Platform.OS === 'android') {
                            setShowDatePicker(false);
                          }
                          if (event.type === 'set' && selectedDate) {
                            onChange(normalizeToDayStart(selectedDate));
                          }
                        }}
                      />
                      {Platform.OS === 'ios' ? (
                        <View style={styles.iosPickerDoneRow}>
                          <Button
                            label="Done"
                            variant="ghost"
                            onPress={() => setShowDatePicker(false)}
                          />
                        </View>
                      ) : null}
                    </View>
                  ) : null}

                  {showDatePicker && Platform.OS === 'web' ? (
                    <View style={styles.webDateControls}>
                      <Button
                        label="-1 day"
                        variant="secondary"
                        onPress={() => onChange(normalizeToDayStart(addDays(value, -1)))}
                      />
                      <Button
                        label="Today"
                        variant="secondary"
                        onPress={() => onChange(normalizeToDayStart(new Date()))}
                      />
                      <Button
                        label="+1 day"
                        variant="secondary"
                        onPress={() => onChange(normalizeToDayStart(addDays(value, 1)))}
                      />
                    </View>
                  ) : null}
                </View>
              )}
            />

            <Controller
              control={control}
              name="priority"
              render={({ field: { onChange, value } }) => (
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Priority</Text>
                  <SegmentedControl
                    options={PRIORITY_OPTIONS}
                    value={value}
                    onChange={onChange}
                    accessibilityLabel="Task priority"
                  />
                </View>
              )}
            />

            {submitError ? (
              <View style={styles.errorBanner} accessibilityLiveRegion="polite">
                <Text style={styles.errorBannerText}>{submitError}</Text>
              </View>
            ) : null}

            {isEditing ? (
              <View style={styles.deleteRow}>
                <Button
                  label="Delete task"
                  variant="dangerText"
                  onPress={handleConfirmDelete}
                  testID="task-delete-button"
                />
              </View>
            ) : null}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: borderWidths.hairline,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  closeButton: {
    width: spacing.touchTarget,
    height: spacing.touchTarget,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  pressed: {
    opacity: opacities.pressed,
  },
  headerTitle: {
    flex: 1,
    ...typography.title,
    color: colors.ink,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  form: {
    width: '100%',
    maxWidth: sizes.maxContentWidth,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  fieldLabel: {
    ...typography.label,
    color: colors.ink,
  },
  dateField: {
    minHeight: spacing.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
  },
  dateFieldPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  dateValue: {
    ...typography.body,
    color: colors.ink,
  },
  pickerContainer: {
    backgroundColor: colors.surface,
    borderWidth: borderWidths.hairline,
    borderColor: colors.border,
    borderRadius: radii.surface,
    padding: spacing.sm,
    marginTop: spacing.xs,
  },
  iosPickerDoneRow: {
    alignItems: 'flex-end',
  },
  webDateControls: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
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
  deleteRow: {
    paddingTop: spacing.md,
    alignItems: 'flex-start',
  },
});
