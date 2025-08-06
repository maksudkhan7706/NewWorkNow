import {useMemo} from 'react';

import {
  EducationLevelLabels,
  ExperienceLabels,
  IndustryLabels,
  JobTypeLabels,
  PageSize,
  ShiftDurationLabels,
  UserRoleList,
} from '@/types/app';

export default function useOptions() {
  const noOption = {label: 'Select', value: ''};

  const userRoleList = useMemo(() => {
    return Object.entries(UserRoleList).map(([value, label]) => ({
      label,
      value,
    }));
  }, []);

  const pageSizeOptions = useMemo(
    () =>
      Object.entries(PageSize)
        .filter(([key]) => isNaN(Number(key)))
        .map(([, value]) => ({
          label: value,
          value: value,
        })),
    [],
  );

  const industryOptions = useMemo(
    () => [
      {label: 'Select Industry', value: ''},
      ...Object.entries(IndustryLabels).map(([value, label]) => ({
        label,
        value,
      })),
    ],
    [],
  );

  const shiftDurationOptions = useMemo(
    () => [
      {label: 'Select Shift Duration', value: ''},
      ...Object.entries(ShiftDurationLabels).map(([value, label]) => ({
        label,
        value,
      })),
    ],
    [],
  );

  const jobTypeOptions = useMemo(
    () => [
      {label: 'Select Job Type', value: ''},
      ...Object.entries(JobTypeLabels).map(([value, label]) => ({
        label,
        value,
      })),
    ],
    [],
  );

  const experienceOptions = useMemo(
    () => [
      noOption,
      ...Object.entries(ExperienceLabels).map(([value, label]) => ({
        label,
        value,
      })),
    ],
    [],
  );

  const educationOptions = useMemo(
    () => [
      noOption,
      ...Object.entries(EducationLevelLabels).map(([value, label]) => ({
        label,
        value,
      })),
    ],
    [],
  );

  return {
    pageSizeOptions,
    jobTypeOptions,
    industryOptions,
    shiftDurationOptions,
    experienceOptions,
    educationOptions,
    userRoleList,
  };
}
