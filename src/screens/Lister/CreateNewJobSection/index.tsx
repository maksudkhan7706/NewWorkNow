import React, {useState} from 'react';
import {StyleSheet, View, ScrollView, Alert} from 'react-native';
import CustomButton from '@/components/ui/CustomButton';
import useOptions from '@/hooks/useOptions';
import {useNavigation} from '@react-navigation/native';
import FormStepOne from './components/FormStepOne';
import FormStepTwo from './components/FormStepTwo';
import FormStepThree from './components/FormStepThree';
import {useCreateJobMutation} from '@/services/job.service'; // ✅ import mutation hook
import Loading from '@/components/ui/Loading';

const steps = ['Job Details', 'Candidate Preferences', 'Description & Pay'];
export type FormType = {
  jobTitle: string;
  industry: string;
  jobType: string;
  shift: string;
  startDate: Date;
  endDate: Date;
  workLocation: string;
  positions: string;
  description?: string;
  amount?: number;
  skills?: string[];
  experience?: string;
  education?: string;
  preferredShift?: string;
  enableSmart?: boolean;
  shortlisting?: boolean;
  payType?: 'hourly' | 'fixed';
  matchScore?: number; // slider value
};

const CreateNewJobSection = () => {
  const navigation = useNavigation<any>();
  const {experienceOptions, educationOptions} = useOptions();
  const [createJob, {isLoading}] = useCreateJobMutation(); // ✅ hook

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
        paymentType: form.payType || 'hourly',
        preferredShift: form.preferredShift || 'Night',
        matchScore: value,
        enableSmartRecommendations: form.enableSmart || false,
        autoShortlistCandidates: form.shortlisting || false,
        experienceLevel: form.experience || '',
        education: form.education || '',
        requiredSkills: form.skills || [],
        saveStatus: 'publish', // abhi publish
      };

      const res = await createJob(payload).unwrap();
      Alert.alert('Success', 'Job created successfully!');
      console.log('Job Created:', res);
      navigation.navigate('OnboardingFlow', {
        screen: 'Tabs',
        params: {
          screen: 'Jobs',
        },
      });
    } catch (err: any) {
      console.error('Error creating job:', err);
      const msg =
        err?.data?.message?.[0] ||
        err?.error ||
        'Failed to create job. Please try again.';
      Alert.alert('Error', msg);
    }
  };

  const [savingAsDraft, setSavingAsDraft] = useState(false);

    const handleNextOrSaveDraft = () => {
    if (step === 2) {
      // ✅ publish, full validation
      if (validateStep()) handleSubmit();
    } else {
      if (validateStep()) setStep(prev => prev + 1);
    }
  };

  const handleSaveDraft = async () => {
    try {
      setSavingAsDraft(true);
      const payload = {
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
        paymentType: form.payType || 'hourly',
        preferredShift: form.preferredShift || 'Night',
        matchScore: value,
        enableSmartRecommendations: form.enableSmart || false,
        autoShortlistCandidates: form.shortlisting || false,
        experienceLevel: form.experience || '',
        education: form.education || '',
        requiredSkills: form.skills || [],
        saveStatus: 'draft', // ✅ draft
      };

      await createJob(payload).unwrap();
      Alert.alert('Success', 'Job saved as draft successfully!');
    } catch (err: any) {
      console.error('Error creating job:', err);
      const msg =
        err?.data?.message?.[0] ||
        err?.error ||
        'Failed to create job. Please try again.';
      Alert.alert('Error', msg);
    } finally {
      setSavingAsDraft(false);
    }
  };

  const handleNextOrPublish = () => {
    if (step === 2) {
      // ✅ publish, full validation
      if (validateStep()) handleSubmit();
    } else {
      if (validateStep()) setStep(prev => prev + 1);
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

  return (
    <>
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
                containerStyle={{
                  borderColor: '#FCA311',
                  borderWidth: 1,
                  backgroundColor: 'transparent',
                }}
                textStyle={{fontWeight: 'normal'}}
                textColor="#1B453F"
                title={step === 1 ? 'Back' : 'Save As Draft'}
                onPress={handleNextOrSaveDraft} // ✅ draft handler
              />
              <CustomButton
                title={
                  isLoading || savingAsDraft
                    ? 'Publishing...'
                    : step === 2
                    ? 'Publish Job'
                    : 'Next'
                }
                onPress={handleNextOrPublish} // ✅ publish/next
              />
            </>
          ) : (
            <>
              <View style={{flex: 1}} />
              <CustomButton
                title={
                  isLoading || savingAsDraft
                    ? 'Publishing...'
                    : step === 2
                    ? 'Publish Job'
                    : 'Next'
                }
                onPress={handleNextOrPublish}
              />
            </>
          )}
        </View>
      </ScrollView>
      {(isLoading || savingAsDraft) && (
        <View style={styles.loadingOverlay}>
          <Loading />
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, padding: 16, backgroundColor: '#fff'},
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ccc',
  },
  activeDot: {
    backgroundColor: '#FCA311',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 20,
    marginTop: 40,
  },
});

export default CreateNewJobSection;