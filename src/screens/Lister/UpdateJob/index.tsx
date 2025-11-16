import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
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
    payType: 'hourly',
    amount: 0,
  });

  const [skillInput, setSkillInput] = useState('');
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [value, setValue] = useState(50);

  // Populate form when job details are loaded
  useEffect(() => {
    if (jobDetails) {
      // Map paymentType: 'contractual' -> 'fixed', 'hourly' -> 'hourly'
      const payType = jobDetails.paymentType === 'contractual' ? 'fixed' : 'hourly';
      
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
        payType: payType,
        amount: jobDetails.amount || 0,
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
      // Map payment type: 'fixed' -> 'contractual', 'hourly' -> 'hourly'
      const paymentType: 'hourly' | 'contractual' = form.payType === 'fixed' ? 'contractual' : (form.payType || 'hourly');
      const preferredShift: 'Morning' | 'Evening' | 'Night' = (form.preferredShift as 'Morning' | 'Evening' | 'Night') || 'Night';
      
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
        paymentType: paymentType,
        preferredShift: preferredShift,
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
      const msg =
        error?.data?.message?.[0] ||
        error?.data?.message ||
        error?.error ||
        'Failed to update job. Please try again.';
      Alert.alert('Error', msg);
    }
  };

  const renderStepDots = () => (
    <View style={styles.progressContainer}>
      {steps.map((stepName, index) => (
        <View key={index} style={styles.stepItem}>
          <View
            style={[
              styles.stepCircle,
              step >= index && styles.stepCircleActive,
            ]}>
            {step > index ? (
              <Feather name="check" size={16} color="#fff" />
            ) : (
              <Typography style={styles.stepNumber}>{index + 1}</Typography>
            )}
          </View>
          <Typography
            style={[
              styles.stepLabel,
              step >= index && styles.stepLabelActive,
            ]}>
            {stepName}
          </Typography>
          {index < steps.length - 1 && (
            <View
              style={[
                styles.stepLine,
                step > index && styles.stepLineActive,
              ]}
            />
          )}
        </View>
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
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {renderStepDots()}
        <View style={styles.formContainer}>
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
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        {step > 0 && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={handlePrev}
            activeOpacity={0.7}>
            <Feather name="arrow-left" size={18} color="#6B7280" />
            <Typography style={styles.backButtonText}>Back</Typography>
          </TouchableOpacity>
        )}
        <View style={{flex: 1}} />
        <TouchableOpacity
          style={styles.nextButton}
          onPress={handleNext}
          activeOpacity={0.8}
          disabled={isLoading}>
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Typography style={styles.nextButtonText}>
                {step === 2 ? 'Update Job' : 'Next'}
              </Typography>
              {step < 2 && (
                <Feather name="arrow-right" size={18} color="#fff" />
              )}
            </>
          )}
        </TouchableOpacity>
      </View>

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <Loading />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Dimensions.get('window').width < 375 ? 12 : 20,
    paddingVertical: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepCircleActive: {
    backgroundColor: '#FCA311',
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6B7280',
  },
  stepLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '500',
    textAlign: 'center',
  },
  stepLabelActive: {
    color: '#111827',
    fontWeight: '600',
  },
  stepLine: {
    position: 'absolute',
    top: 18,
    left: '50%',
    right: '-50%',
    height: 2,
    backgroundColor: '#E5E7EB',
    zIndex: -1,
  },
  stepLineActive: {
    backgroundColor: '#FCA311',
  },
  formContainer: {
    padding: Dimensions.get('window').width < 375 ? 12 : 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Dimensions.get('window').width < 375 ? 12 : 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 5,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 12,
  },
  backButtonText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
    marginLeft: 6,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#FCA311',
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    minWidth: 120,
  },
  nextButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    marginRight: 6,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
});

export default UpdateJob;

