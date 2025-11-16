// FormStepOne.tsx
import CustomDropdown from '@/components/ui/CustomDropdown';
import React from 'react';
import {View, StyleSheet, Dimensions} from 'react-native';
import Typography from '@/components/ui/Typography';
import Feather from 'react-native-vector-icons/Feather';
import Input from './Input';
import useOptions from '@/hooks/useOptions';
import CustomDatePicker from '@/components/ui/CustomDatePicker';
import CustomTimePicker from '@/components/ui/CustomTimePicker';

type FormType = {
  jobTitle: string;
  industry: string;
  jobType: string;
  shift: string;
  startDate: Date;
  endDate: Date;
  startTime?: string;
  endTime?: string;
  workLocation: string;
  positions: string;
};
type Props = {
  form: FormType;
  errors: Partial<Record<keyof FormType, string>>;
  handleChange: <K extends keyof FormType>(key: K, value: FormType[K]) => void;
};

const FormStepOne: React.FC<Props> = ({form, errors, handleChange}) => {
  const {industryOptions, jobTypeOptions, shiftDurationOptions} = useOptions();

  // positions options 1-10
  const positionsOptions = Array.from({length: 10}, (_, i) => ({
    label: `${i + 1} Position${i + 1 > 1 ? 's' : ''}`,
    value: `${i + 1}`,
  }));

  return (
    <View style={styles.container}>
      {/* Job Title */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="briefcase" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Job Information</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Job Title *</Typography>
            <Input
              placeholder="e.g. Frontend Developer"
              value={form.jobTitle}
              onChangeText={v => handleChange('jobTitle', v)}
              error={errors.jobTitle}
              style={styles.input}
            />
          </View>

          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Industry *</Typography>
            <CustomDropdown
              placeholder="Select Industry"
              value={form.industry}
              onValueChange={v => handleChange('industry', v)}
              items={industryOptions}
              error={errors?.industry}
              style={styles.dropdown}
            />
          </View>

          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Job Type *</Typography>
            <CustomDropdown
              placeholder="Select Job Type"
              value={form.jobType}
              onValueChange={v => handleChange('jobType', v)}
              items={jobTypeOptions}
              error={errors?.jobType}
              style={styles.dropdown}
            />
          </View>

          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Shift Duration *</Typography>
            <CustomDropdown
              placeholder="Select Shift Duration"
              value={form.shift}
              onValueChange={v => handleChange('shift', v)}
              items={shiftDurationOptions}
              error={errors?.shift}
              style={styles.dropdown}
            />
          </View>

          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Number of Positions *</Typography>
            <CustomDropdown
              placeholder="Select Number of Positions"
              value={form.positions}
              onValueChange={v => handleChange('positions', v)}
              items={positionsOptions}
              error={errors.positions}
              style={styles.dropdown}
            />
          </View>
        </View>
      </View>

      {/* Dates & Times */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="calendar" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Shift Schedule</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.dateRow}>
            <View style={[styles.dateContainer, styles.dateContainerFirst]}>
              <Typography style={styles.inputLabel}>Start Date *</Typography>
              <CustomDatePicker
                value={form.startDate || new Date()}
                onChange={date => handleChange('startDate', date)}
                error={errors.startDate}
              />
            </View>
            <View style={[styles.dateContainer, styles.dateContainerLast]}>
              <Typography style={styles.inputLabel}>End Date *</Typography>
              <CustomDatePicker
                value={form.endDate || new Date()}
                onChange={date => handleChange('endDate', date)}
                minimumDate={form.startDate || undefined}
                error={errors.endDate}
              />
            </View>
          </View>
        </View>
      </View>

      {/* Work Location */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="map-pin" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Location</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Work Location *</Typography>
            <Input
              placeholder="Enter Work Location"
              value={form.workLocation}
              onChangeText={v => handleChange('workLocation', v)}
              error={errors.workLocation}
              style={styles.input}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  dropdown: {
    marginBottom: 0,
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
});

export default React.memo(FormStepOne);