// FormStepOne.tsx
import CustomDropdown from '@/components/ui/CustomDropdown';
import React, {useState} from 'react';
import {View} from 'react-native';
import Input from './Input';
import useOptions from '@/hooks/useOptions';
import CustomDateTimePicker from '@/components/ui/CustomDateTimePicker';

type FormType = {
  jobTitle: string;
  industry: string;
  jobType: string;
  shift: string;
  startDate: string;
  endDate: string;
  workLocation: string;
  positions: string; // ✅ add this
};
type Props = {
  form: FormType;
  errors: Partial<Record<keyof FormType, string>>;
  handleChange: <K extends keyof FormType>(key: K, value: FormType[K]) => void;
};

const FormStepOne: React.FC<Props> = ({form, errors, handleChange}) => {
  const {industryOptions, jobTypeOptions, shiftDurationOptions} = useOptions();
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDateTime, setEndDateTime] = useState<Date | null>(null);

  // ✅ positions options 1-10
  const positionsOptions = Array.from({length: 10}, (_, i) => ({
    label: `${i + 1} Position${i + 1 > 1 ? 's' : ''}`,
    value: `${i + 1}`,
  }));

  return (
    <View style={{flex: 1}}>
      <Input
        label="Job Title"
        placeholder="e.g. Frontend Developer"
        value={form.jobTitle}
        onChangeText={v => handleChange('jobTitle', v)}
        error={errors.jobTitle}
      />

      <CustomDropdown
        label="Industry"
        placeholder="Industry"
        value={form.industry}
        onValueChange={v => handleChange('industry', v)}
        items={industryOptions}
        error={errors?.industry}
      />

      <CustomDropdown
        label="Job Type"
        placeholder="Job Type"
        value={form.jobType}
        onValueChange={v => handleChange('jobType', v)}
        items={jobTypeOptions}
        error={errors?.jobType}
      />

      <CustomDropdown
        label="Shift Duration"
        placeholder="Shift Duration"
        value={form.shift}
        onValueChange={v => handleChange('shift', v)}
        items={shiftDurationOptions}
        error={errors?.shift}
      />

      <CustomDateTimePicker
        value={form.startDate || new Date()}
        onChange={date => handleChange('startDate', date)}
        placeholder="Select Start Date & Time"
      />

      <CustomDateTimePicker
        value={form.endDate || new Date()}
        onChange={date => handleChange('endDate', date)}
        placeholder="Select End Date & Time"
      />

      <Input
        label="Work Location"
        placeholder="Enter Work Location"
        value={form.workLocation}
        onChangeText={v => handleChange('workLocation', v)}
        error={errors.workLocation}
      />

      {/* ✅ Number of Positions Dropdown */}
      <CustomDropdown
        label="Number of Positions"
        placeholder="Select Number of Positions"
        value={form.positions}
        onValueChange={v => handleChange('positions', v)}
        items={positionsOptions}
        error={errors.positions}
      />
    </View>
  );
};

export default React.memo(FormStepOne);