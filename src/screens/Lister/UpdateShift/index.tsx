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
import {showSuccessToast, showErrorToast, showInfoToast} from '@/utils/toast';
import {useNavigation, useRoute} from '@react-navigation/native';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import * as z from 'zod';
import dayjs from 'dayjs';
import Feather from 'react-native-vector-icons/Feather';

import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import CustomTextInput from '@/components/ui/CustomTextInput';
import CustomDatePicker from '@/components/ui/CustomDatePicker';
import CustomTimePicker from '@/components/ui/CustomTimePicker';
import CustomDropdown from '@/components/ui/CustomDropdown';

import {
  useGetShiftDetailsQuery,
  useUpdateShiftMutation,
} from '@/services/shifts.service';
import {UpdateShiftPayload, ShiftStatus} from '@/types/shifts';

const updateShiftSchema = z.object({
  startDate: z.date().optional().nullable(),
  endDate: z.date().optional().nullable(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  status: z.nativeEnum(ShiftStatus).optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
  breakMinutes: z.number().min(0).optional().nullable(),
}).refine((data) => {
  if (data.endDate && data.startDate) {
    return data.endDate >= data.startDate;
  }
  return true;
}, {
  message: 'End date must be after or equal to start date',
  path: ['endDate'],
});

type UpdateShiftFormData = z.infer<typeof updateShiftSchema>;

const UpdateShift: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {shiftId} = (route.params as {shiftId: string}) || {};

  const {data: shift, isLoading: isLoadingShift} = useGetShiftDetailsQuery(
    shiftId || '',
    {skip: !shiftId},
  );
  const [updateShift, {isLoading: isUpdating}] = useUpdateShiftMutation();

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: {errors},
  } = useForm<UpdateShiftFormData>({
    resolver: zodResolver(updateShiftSchema),
    defaultValues: {
      startDate: null,
      endDate: null,
      startTime: '',
      endTime: '',
      status: ShiftStatus.SCHEDULED,
      location: '',
      notes: '',
      breakMinutes: 0,
    },
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');

  useEffect(() => {
    if (shift) {
      if (shift.startDate) {
        setValue('startDate', new Date(shift.startDate));
      }
      if (shift.endDate) {
        setValue('endDate', new Date(shift.endDate));
      }
      if (shift.startTime) {
        setValue('startTime', shift.startTime);
      }
      if (shift.endTime) {
        setValue('endTime', shift.endTime);
      }
      if (shift.status) {
        setValue('status', shift.status as ShiftStatus);
      }
      if (shift.location) {
        setValue('location', shift.location);
      }
      if (shift.notes) {
        setValue('notes', shift.notes);
      }
      if (shift.breakMinutes !== undefined) {
        setValue('breakMinutes', shift.breakMinutes);
      }
    }
  }, [shift, setValue]);

  const onSubmit = async (data: UpdateShiftFormData) => {
    try {
      const payload: UpdateShiftPayload = {};

      if (data.startDate) {
        payload.startDate = dayjs(data.startDate).format('YYYY-MM-DD');
      }
      if (data.endDate) {
        payload.endDate = dayjs(data.endDate).format('YYYY-MM-DD');
      }
      if (data.startTime) {
        payload.startTime = data.startTime;
      }
      if (data.endTime) {
        payload.endTime = data.endTime;
      }
      if (data.status) {
        payload.status = data.status;
      }
      if (data.location !== undefined) {
        payload.location = data.location || undefined;
      }
      if (data.notes !== undefined) {
        payload.notes = data.notes || undefined;
      }
      if (data.breakMinutes !== undefined && data.breakMinutes !== null) {
        payload.breakMinutes = data.breakMinutes >= 0 ? data.breakMinutes : undefined;
      }

      if (Object.keys(payload).length === 0) {
        showInfoToast('No Changes', 'No changes to update');
        return;
      }

      if (!shiftId) {
        showErrorToast('Validation Error', 'Shift ID is missing');
        return;
      }

      await updateShift({shiftId, payload}).unwrap();
      showSuccessToast('Shift updated successfully');
      setTimeout(() => {
        navigation.goBack();
      }, 1500);
    } catch (error: any) {
      showErrorToast('Failed to update shift', error);
    }
  };

  const statusOptions = [
    {label: 'Scheduled', value: ShiftStatus.SCHEDULED},
    {label: 'In Progress', value: ShiftStatus.IN_PROGRESS},
    {label: 'Completed', value: ShiftStatus.COMPLETED},
    {label: 'Missed', value: ShiftStatus.MISSED},
    {label: 'Cancelled', value: ShiftStatus.CANCELLED},
  ];

  if (isLoadingShift) {
    return (
      <DrawerHeaderWrapper headerTitle="Update Shift" leftIcon="edit-2" showBackButton={true}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FCA311" />
        </View>
      </DrawerHeaderWrapper>
    );
  }

  if (!shift) {
    return (
      <DrawerHeaderWrapper headerTitle="Update Shift" leftIcon="edit-2" showBackButton={true}>
        <View style={styles.centerContainer}>
          <Typography style={styles.errorText}>Shift not found</Typography>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}>
            <Typography style={styles.backButtonText}>Go Back</Typography>
          </TouchableOpacity>
        </View>
      </DrawerHeaderWrapper>
    );
  }

  return (
    <DrawerHeaderWrapper headerTitle="Update Shift" leftIcon="edit-2" showBackButton={true}>
      <ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Shift Information */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="info" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>
                Shift Information
              </Typography>
            </View>
            <View style={styles.sectionContent}>
              <View style={styles.inputGroup}>
                <Typography style={styles.inputLabel}>Associated Job</Typography>
                <CustomTextInput
                  value={`${shift.jobId?.jobTitle || 'N/A'} - ${shift._id}`}
                  editable={false}
                  style={styles.input}
                />
              </View>
            </View>
          </View>

          {/* Shift Dates */}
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
                  <Typography style={styles.inputLabel}>Start Date</Typography>
                  <Controller
                    control={control}
                    name="startDate"
                    render={({field: {onChange, value}}) => (
                      <CustomDatePicker
                        value={value || undefined}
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
                  <Typography style={styles.inputLabel}>End Date</Typography>
                  <Controller
                    control={control}
                    name="endDate"
                    render={({field: {onChange, value}}) => (
                      <CustomDatePicker
                        value={value || undefined}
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

          {/* Shift Times */}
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
                  <Typography style={styles.inputLabel}>Start Time</Typography>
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
                  <Typography style={styles.inputLabel}>End Time</Typography>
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

          {/* Update Status */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="check-circle" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>
                Update Status
              </Typography>
            </View>
            <View style={styles.sectionContent}>
              <Controller
                control={control}
                name="status"
                render={({field: {onChange, value}}) => (
                  <CustomDropdown
                    placeholder="Select Status"
                    items={statusOptions}
                    value={value || ''}
                    onValueChange={(selectedValue) => {
                      onChange(selectedValue as ShiftStatus);
                    }}
                    style={styles.dropdown}
                  />
                )}
              />
              {errors.status && (
                <Typography style={styles.errorText}>
                  {errors.status.message}
                </Typography>
              )}
            </View>
          </View>

          {/* Additional Information */}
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
            disabled={isUpdating}>
            {isUpdating ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Feather name="check-circle" size={18} color="#fff" />
                <Typography style={styles.submitButtonText}>
                  Update Shift
                </Typography>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </DrawerHeaderWrapper>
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
  backButton: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#FCA311',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default UpdateShift;

