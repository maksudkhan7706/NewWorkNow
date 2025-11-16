import React, {useEffect} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import * as z from 'zod';
import dayjs from 'dayjs';
import Feather from 'react-native-vector-icons/Feather';

import Typography from '@/components/ui/Typography';
import CustomTextInput from '@/components/ui/CustomTextInput';
import CustomDatePicker from '@/components/ui/CustomDatePicker';
import CustomTimePicker from '@/components/ui/CustomTimePicker';
import CustomDropdown from '@/components/ui/CustomDropdown';

import {
  useGetActiveNonAssignedJobsQuery,
} from '@/services/job.service';
import {
  useCreateShiftMutation,
} from '@/services/shifts.service';
import {CreateShiftPayload} from '@/types/shifts';
import {ActiveNonAssignedJobItem} from '@/types/job';

const createShiftSchema = z.object({
  appId: z.string().min(1, 'Job application is required'),
  jobId: z.string().min(1, 'Job is required'),
  assigneeId: z.string().min(1, 'Assignee is required'),
  startDate: z.date({required_error: 'Start date is required'}),
  endDate: z.date({required_error: 'End date is required'}),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  location: z.string().optional(),
  notes: z.string().optional(),
  breakMinutes: z.number().min(0).optional(),
}).refine((data) => {
  if (data.endDate && data.startDate) {
    return data.endDate >= data.startDate;
  }
  return true;
}, {
  message: 'End date must be after or equal to start date',
  path: ['endDate'],
});

type CreateShiftFormData = z.infer<typeof createShiftSchema>;

const CreateShift: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const jobIdFromParams = (route.params as any)?.jobId;

  const {data: activeJobs = [], isLoading: isLoadingJobs} =
    useGetActiveNonAssignedJobsQuery();
  const [createShift, {isLoading: isCreating}] = useCreateShiftMutation();

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: {errors},
  } = useForm<CreateShiftFormData>({
    resolver: zodResolver(createShiftSchema),
    defaultValues: {
      appId: '',
      jobId: '',
      assigneeId: '',
      startDate: new Date(),
      endDate: new Date(),
      startTime: '',
      endTime: '',
      location: '',
      notes: '',
      breakMinutes: 0,
    },
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');

  useEffect(() => {
    if (jobIdFromParams && activeJobs.length > 0) {
      const matchingJob = activeJobs.find(
        job => job.appliedFor._id === jobIdFromParams,
      );
      if (matchingJob) {
        setValue('appId', matchingJob._id);
        setValue('jobId', matchingJob.appliedFor._id);
        setValue('assigneeId', matchingJob.appliedBy._id);
      }
    }
  }, [jobIdFromParams, activeJobs, setValue]);

  const onSubmit = async (data: CreateShiftFormData) => {
    try {
      const payload: CreateShiftPayload = {
        appId: data.appId,
        jobId: data.jobId,
        assigneeId: data.assigneeId,
        startDate: dayjs(data.startDate).format('YYYY-MM-DD'),
        endDate: dayjs(data.endDate).format('YYYY-MM-DD'),
        startTime: data.startTime,
        endTime: data.endTime,
        ...(data.location && {location: data.location}),
        ...(data.notes && {notes: data.notes}),
        ...(data.breakMinutes !== undefined &&
          data.breakMinutes > 0 && {breakMinutes: data.breakMinutes}),
      };

      await createShift(payload).unwrap();
      Alert.alert('Success', 'Shift created successfully', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.data?.message || 'Failed to create shift',
      );
    }
  };

  const jobOptions = activeJobs.map((job: ActiveNonAssignedJobItem) => ({
    label: `${job.appliedFor.jobTitle} - ${job.appliedBy.first_name} ${job.appliedBy.last_name}`,
    value: job._id,
    jobId: job.appliedFor._id,
    assigneeId: job.appliedBy._id,
  }));

  if (isLoadingJobs) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FCA311" />
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Step 1: Select Job Application */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="briefcase" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>
                Select Job Application
              </Typography>
            </View>
            <View style={styles.sectionContent}>
              <Controller
                control={control}
                name="appId"
                render={({field: {onChange, value}}) => (
                  <CustomDropdown
                    placeholder="Select a job application"
                    items={jobOptions}
                    value={value}
                    onValueChange={(selectedValue) => {
                      onChange(selectedValue);
                      const selected = activeJobs.find(
                        (job: ActiveNonAssignedJobItem) => job._id === selectedValue,
                      );
                      if (selected) {
                        setValue('appId', selected._id);
                        setValue('jobId', selected.appliedFor._id);
                        setValue('assigneeId', selected.appliedBy._id);
                      }
                    }}
                    style={styles.dropdown}
                  />
                )}
              />
              {errors.appId && (
                <Typography style={styles.errorText}>
                  {errors.appId.message}
                </Typography>
              )}
            </View>
          </View>

          {/* Step 2: Select Shift Date */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="calendar" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>
                Shift Dates
              </Typography>
            </View>
            <View style={styles.sectionContent}>
              <View style={styles.dateRow}>
                <View style={[styles.dateContainer, styles.dateContainerFirst]}>
                  <Typography style={styles.inputLabel}>Start Date *</Typography>
                  <Controller
                    control={control}
                    name="startDate"
                    render={({field: {onChange, value}}) => (
                      <CustomDatePicker
                        value={value}
                        onChange={(date) => {
                          onChange(date);
                          if (endDate && date && date > endDate) {
                            setValue('endDate', date);
                          }
                        }}
                        maximumDate={endDate || undefined}
                        error={errors.startDate?.message}
                      />
                    )}
                  />
                </View>

                <View style={[styles.dateContainer, styles.dateContainerLast]}>
                  <Typography style={styles.inputLabel}>End Date *</Typography>
                  <Controller
                    control={control}
                    name="endDate"
                    render={({field: {onChange, value}}) => (
                      <CustomDatePicker
                        value={value}
                        onChange={onChange}
                        minimumDate={startDate || undefined}
                        error={errors.endDate?.message}
                      />
                    )}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Step 3: Select Time */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="clock" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>
                Shift Times
              </Typography>
            </View>
            <View style={styles.sectionContent}>
              <View style={styles.timeRow}>
                <View style={[styles.timeContainer, styles.timeContainerFirst]}>
                  <Typography style={styles.inputLabel}>Start Time *</Typography>
                  <Controller
                    control={control}
                    name="startTime"
                    render={({field: {onChange, value}}) => (
                      <CustomTimePicker
                        value={value ? new Date(`2000-01-01T${value}`) : new Date()}
                        onChange={(time) => {
                          const timeStr = dayjs(time).format('HH:mm');
                          onChange(timeStr);
                        }}
                        placeholder="Select start time"
                        error={errors.startTime?.message}
                        style={styles.timePicker}
                      />
                    )}
                  />
                </View>

                <View style={[styles.timeContainer, styles.timeContainerLast]}>
                  <Typography style={styles.inputLabel}>End Time *</Typography>
                  <Controller
                    control={control}
                    name="endTime"
                    render={({field: {onChange, value}}) => (
                      <CustomTimePicker
                        value={value ? new Date(`2000-01-01T${value}`) : new Date()}
                        onChange={(time) => {
                          const timeStr = dayjs(time).format('HH:mm');
                          onChange(timeStr);
                        }}
                        placeholder="Select end time"
                        error={errors.endTime?.message}
                        style={styles.timePicker}
                      />
                    )}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Step 4: Additional Information */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="info" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>
                Additional Information
              </Typography>
            </View>
            <View style={styles.sectionContent}>
              <View style={styles.inputGroup}>
                <Typography style={styles.inputLabel}>Location</Typography>
                <Controller
                  control={control}
                  name="location"
                  render={({field: {onChange, value}}) => (
                    <CustomTextInput
                      placeholder="e.g., Main Warehouse, Building A"
                      value={value || ''}
                      onChangeText={onChange}
                      error={errors.location?.message}
                      style={styles.input}
                    />
                  )}
                />
              </View>

              <View style={styles.inputGroup}>
                <Typography style={styles.inputLabel}>Notes</Typography>
                <Controller
                  control={control}
                  name="notes"
                  render={({field: {onChange, value}}) => (
                    <CustomTextInput
                      placeholder="e.g., Bring safety equipment"
                      value={value || ''}
                      onChangeText={onChange}
                      multiline
                      numberOfLines={3}
                      error={errors.notes?.message}
                      style={styles.input}
                    />
                  )}
                />
              </View>

              <View style={styles.inputGroup}>
                <Typography style={styles.inputLabel}>Break Minutes</Typography>
                <Controller
                  control={control}
                  name="breakMinutes"
                  render={({field: {onChange, value}}) => (
                    <CustomTextInput
                      placeholder="0"
                      value={value?.toString() || '0'}
                      onChangeText={(text) => {
                        const num = parseInt(text, 10);
                        onChange(isNaN(num) ? 0 : num);
                      }}
                      keyboardType="numeric"
                      error={errors.breakMinutes?.message}
                      style={styles.input}
                    />
                  )}
                />
              </View>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit(onSubmit)}
            activeOpacity={0.8}
            disabled={isCreating}>
            {isCreating ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Feather name="check-circle" size={18} color="#fff" />
                <Typography style={styles.submitButtonText}>
                  Create Shift
                </Typography>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  content: {
    padding: Dimensions.get('window').width < 375 ? 12 : 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sectionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: 0.3,
  },
  sectionContent: {
    paddingTop: 4,
  },
  dropdown: {
    marginBottom: 0,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 8,
    marginLeft: 4,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateContainer: {
    flex: 1,
  },
  dateContainerFirst: {
    marginRight: 12,
  },
  dateContainerLast: {
    marginRight: 0,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeContainer: {
    flex: 1,
  },
  timeContainerFirst: {
    marginRight: 12,
  },
  timeContainerLast: {
    marginRight: 0,
  },
  timePicker: {
    marginBottom: 0,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    marginBottom: 0,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCA311',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 16,
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default CreateShift;

