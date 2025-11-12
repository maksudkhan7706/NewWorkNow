import React, {useState, useEffect} from 'react';
import {StyleSheet, View, ScrollView, Alert} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import CustomButton from '@/components/ui/CustomButton';
import useOptions from '@/hooks/useOptions';
import FormStepOne from '../CreateNewJobSection/components/FormStepOne';
import FormStepTwo from '../CreateNewJobSection/components/FormStepTwo';
import FormStepThree from '../CreateNewJobSection/components/FormStepThree';
import {useGetJobDetailsQuery, useUpdateJobMutation} from '@/services/job.service';
import Loading from '@/components/ui/Loading';
import Typography from '@/components/ui/Typography';
import {FormType} from '../CreateNewJobSection';

const steps = ['Job Details', 'Candidate Preferences', 'Description & Pay'];

type RouteParams = {
  jobId: string;
};

const UpdateJob = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const {jobId} = (route.params as RouteParams) || {};
  const {experienceOptions, educationOptions} = useOptions();
  const [updateJob, {isLoading}] = useUpdateJobMutation();

  const {data: jobDetails, isLoading: isLoadingJob} = useGetJobDetailsQuery(
    jobId,
    {
      skip: !jobId,
    },
  );

  const [form, setForm] = useState<FormType>({
    jobTitle: '',
    industry: '',
    jobType: '',
    shift: '',
    startDate: new Date(),
    endDate: new Date(),
    workLocation: '',
    positions: '1',
    description: '',
    skills: [],
    experience: '',
    education: '',
    preferredShift: '',
    enableSmart: false,
    shortlisting: false,
  });

  const [skillInput, setSkillInput] = useState('');
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [value, setValue] = useState(50);

  // Populate form when job details are loaded
  useEffect(() => {
    if (jobDetails) {
      setForm({
        jobTitle: jobDetails.jobTitle || '',
        industry: jobDetails.industry || '',
        jobType: jobDetails.jobType || '',
        shift: jobDetails.shiftDuration || '',
        startDate: new Date(jobDetails.shiftStartsAt),
        endDate: new Date(jobDetails.shiftEndsAt),
        workLocation: jobDetails.workLocation || '',
        positions: jobDetails.positions?.toString() || '1',
        description: jobDetails.description || '',
        skills: jobDetails.requiredSkills || [],
        experience: jobDetails.experienceLevel || '',
        education: jobDetails.education || '',
        preferredShift: jobDetails.preferredShift || '',
        enableSmart: jobDetails.enableSmartRecommendations || false,
        shortlisting: jobDetails.autoShortlistCandidates || false,
      });
      setValue(jobDetails.matchScore || 50);
    }
  }, [jobDetails]);

  useEffect(() => {
    navigation.setOptions({
      title: 'Update Job',
      headerShown: true,
    });
  }, [navigation]);

  const handleChange = <K extends keyof FormType>(
    key: K,
    value: FormType[K],
  ) => {
    setForm(prev => ({...prev, [key]: value}));
  };

  const handleAddSkill = () => {
    if (!skillInput.trim()) return;
    const existingSkills = form.skills || [];
    if (!existingSkills.includes(skillInput.trim())) {
      handleChange('skills', [...existingSkills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    handleChange('skills', form.skills?.filter(s => s !== skill) || []);
  };

  const validateStep = () => {
    const stepErrors: {[key: string]: string} = {};

    if (step === 0) {
      if (!form.jobTitle.trim()) stepErrors.jobTitle = 'Job Title is required';
      if (!form.industry) stepErrors.industry = 'Please select an industry';
      if (!form.jobType) stepErrors.jobType = 'Please select a job type';
      if (!form.shift) stepErrors.shift = 'Please select a shift duration';
      if (!form.startDate)
        stepErrors.startDate = 'Start Date & Time is required';
      if (!form.endDate) stepErrors.endDate = 'End Date & Time is required';
      if (!form.workLocation.trim())
        stepErrors.workLocation = 'Please enter work location';
      if (!form.positions)
        stepErrors.positions = 'Please select number of positions';
    }

    if (step === 1) {
      if (!form.skills || form.skills.length === 0)
        stepErrors.skills = 'At least one skill is required';
      if (!form.experience)
        stepErrors.experience = 'Please select experience level';
      if (!form.education)
        stepErrors.education = 'Please select education/certification';
    }

    if (step === 2) {
      if (!form.description || !form.description.trim())
        stepErrors.description =
          'Description must be longer than or equal to 10 characters';
      if (!form.amount) stepErrors.amount = 'Please enter a valid amount';
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      if (step < 2) {
        setStep(prev => prev + 1);
      } else {
        handleSubmit();
      }
    }
  };

  const handlePrev = () => setStep(prev => Math.max(0, prev - 1));

  const handleSubmit = async () => {
    try {
      const payload = {
        _id: jobId,
        jobTitle: form.jobTitle,
        jobType: form.jobType,
        industry: form.industry,
        shiftDuration: form.shift,
        shiftStartsAt: form.startDate.toISOString(),
        shiftEndsAt: form.endDate.toISOString(),
        workLocation: form.workLocation,
        description: form.description || '',
        amount: Number(form.amount) || 0,
        positions: Number(form.positions) || 1,
        paymentType: 'hourly',
        preferredShift: form.preferredShift || 'Night',
        matchScore: value,
        enableSmartRecommendations: form.enableSmart || false,
        autoShortlistCandidates: form.shortlisting || false,
        experienceLevel: form.experience || '',
        education: form.education || '',
        requiredSkills: form.skills || [],
      };

      await updateJob(payload).unwrap();
      Alert.alert('Success', 'Job updated successfully');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to update job');
    }
  };

  const renderStepDots = () => (
    <View style={styles.dotsContainer}>
      {steps.map((_, index) => (
        <View
          key={index}
          style={[styles.dot, step === index && styles.activeDot]}
        />
      ))}
    </View>
  );

  if (isLoadingJob) {
    return (
      <View style={styles.centerContainer}>
        <Loading />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {renderStepDots()}
      {step === 0 && (
        <FormStepOne
          form={form}
          errors={errors}
          handleChange={handleChange}
        />
      )}
      {step === 1 && (
        <FormStepTwo
          form={form}
          errors={errors}
          handleChange={handleChange as (key: string, value: any) => void}
          skillInput={skillInput}
          setSkillInput={setSkillInput}
          handleAddSkill={handleAddSkill}
          handleRemoveSkill={handleRemoveSkill}
          value={value}
          setValue={setValue}
          experienceOptions={experienceOptions}
          educationOptions={educationOptions}
        />
      )}
      {step === 2 && (
        <FormStepThree
          form={form}
          errors={errors}
          handleChange={handleChange}
        />
      )}
      <View style={styles.buttonRow}>
        {step > 0 ? (
          <>
            <CustomButton
              title="Previous"
              onPress={handlePrev}
              style={styles.prevButton}
            />
            <CustomButton
              title={step === 2 ? 'Update Job' : 'Next'}
              onPress={handleNext}
              style={styles.nextButton}
              loading={isLoading}
            />
          </>
        ) : (
          <CustomButton
            title="Next"
            onPress={handleNext}
            style={styles.nextButton}
          />
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E8E8E8',
  },
  activeDot: {
    backgroundColor: '#FCA311',
    width: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    gap: 12,
  },
  prevButton: {
    flex: 1,
    backgroundColor: '#E8E8E8',
  },
  nextButton: {
    flex: 1,
    backgroundColor: '#FCA311',
  },
});

export default UpdateJob;

