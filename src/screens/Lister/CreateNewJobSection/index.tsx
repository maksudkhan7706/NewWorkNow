import React, {useState} from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import CustomDropdown from '@/components/ui/CustomDropdown';
import CustomButton from '@/components/ui/CustomButton';
import useOptions from '@/hooks/useOptions';
import {useNavigation} from '@react-navigation/native';

const steps = ['Job Details', 'Candidate Preferences', 'Description & Pay'];

const initialForm = {
  jobTitle: '',
  industry: '',
  jobType: '',
  shift: '',
  startDate: '',
  endDate: '',
  workLocation: '',
  skills: [],
  experience: '',
  salary: '',
  education: '',
  enableSmart: true,
  shortlisting: false,
  description: '',
  payType: 'hourly',
  amount: '',
  matchScore: 50,
};

const CreateNewJobSection = () => {
  const navigation = useNavigation<any>();

  const {
    industryOptions,
    jobTypeOptions,
    shiftDurationOptions,
    experienceOptions,
    educationOptions,
  } = useOptions();
  const [form, setForm] = useState(initialForm);
  const [skillInput, setSkillInput] = useState('');
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const handleChange = (key: keyof typeof form, value: any) => {
    setForm(prev => ({...prev, [key]: value}));
    if (errors[key]) {
      setErrors(prev => {
        const newErrors = {...prev};
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const handleAddSkill = () => {
    if (skillInput.trim() && !form.skills.includes(skillInput.trim())) {
      handleChange('skills', [...form.skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    handleChange(
      'skills',
      form.skills.filter(s => s !== skill),
    );
  };

  const validateStep = () => {
    const stepErrors: {[key: string]: string} = {};
    if (step === 0) {
      if (!form.jobTitle.trim()) stepErrors.jobTitle = 'Required';
      if (!form.industry) stepErrors.industry = 'Required';
      if (!form.jobType) stepErrors.jobType = 'Required';
      if (!form.shift) stepErrors.shift = 'Required';
      if (!form.startDate) stepErrors.startDate = 'Required';
      if (!form.endDate) stepErrors.endDate = 'Required';
      if (!form.workLocation.trim()) stepErrors.workLocation = 'Required';
    }
    if (step === 1) {
      if (form.skills.length === 0) stepErrors.skills = 'At least one skill';
      if (!form.experience) stepErrors.experience = 'Required';
      if (!form.education) stepErrors.education = 'Required';
    }
    if (step === 2) {
      if (!form.description.trim()) stepErrors.description = 'Required';
      if (!form.amount) stepErrors.amount = 'Required';
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      if (step < 2) setStep(prev => prev + 1);
      else handleSubmit();
    }
  };

  const handlePrev = () => setStep(prev => Math.max(0, prev - 1));

  const handleSubmit = () => {
    // Alert.alert('Job Submitted', JSON.stringify(form, null, 2));
    navigation.navigate('OnboardingFlow', {
      screen: 'Tabs',
      params: {
        screen: 'Jobs',
      },
    });
  };

  const Input = ({
    label,
    value,
    placeholder,
    onChangeText,
    multiline = false,
    error,
    style,
  }: any) => (
    <View style={[styles.inputWrapper, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          multiline && styles.multiline,
          error && {borderColor: 'red'},
        ]}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        placeholderTextColor="#888"
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );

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
    <ScrollView style={styles.container}>
      {renderStepDots()}

      {step === 0 && (
        <View style={{}}>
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

          <Input
            label="Start Date & Time"
            placeholder="mm/dd/yyyy --:-- --"
            value={form.startDate}
            onChangeText={v => handleChange('startDate', v)}
            error={errors.startDate}
          />
          <Input
            label="End Date & Time"
            placeholder="mm/dd/yyyy --:-- --"
            value={form.endDate}
            onChangeText={v => handleChange('endDate', v)}
            error={errors.endDate}
          />
          <Input
            label="Work Location"
            placeholder="Enter Work Location"
            value={form.workLocation}
            onChangeText={v => handleChange('workLocation', v)}
            error={errors.workLocation}
          />
        </View>
      )}

      {step === 1 && (
        <>
          <Text style={styles.label}>Required Skills</Text>
          <TextInput
            placeholder="Add a skill and press Enter"
            style={styles.input}
            value={skillInput}
            onChangeText={setSkillInput}
            onSubmitEditing={handleAddSkill}
          />
          <View style={styles.skillWrap}>
            {form.skills.map(skill => (
              <TouchableOpacity
                key={skill}
                style={styles.chip}
                onPress={() => handleRemoveSkill(skill)}>
                <Text>{skill} ✕</Text>
              </TouchableOpacity>
            ))}
          </View>
          {errors.skills && <Text style={styles.error}>{errors.skills}</Text>}

          <CustomDropdown
            label="Experince Level"
            placeholder="Experience Level"
            value={form.experience}
            onValueChange={v => handleChange('experience', v)}
            items={experienceOptions}
            error={errors.experience}
          />

          <CustomDropdown
            label="Education/Certifications"
            placeholder="Education/Certifications"
            value={form.education}
            onValueChange={v => handleChange('education', v)}
            items={educationOptions}
            error={errors.education}
          />

          <View style={styles.switchRow}>
            <Text>Enable Smart Recommendations</Text>
            <Switch
              value={form.enableSmart}
              onValueChange={v => handleChange('enableSmart', v)}
            />
          </View>

          <View style={styles.switchRow}>
            <Text>Auto Shortlisting</Text>
            <Switch
              value={form.shortlisting}
              onValueChange={v => handleChange('shortlisting', v)}
            />
          </View>
        </>
      )}

      {step === 2 && (
        <>
          <Input
            label="Job Description"
            placeholder="Description the job responsibilities, requirements, and expectations..."
            multiline
            value={form.description}
            onChangeText={v => handleChange('description', v)}
            error={errors.description}
            style={{width: '100%'}}
          />

          <Input
            label="Amount"
            value={form.amount}
            onChangeText={v => handleChange('amount', v)}
            error={errors.amount}
          />

          <Text style={styles.label}>Pay Type</Text>
          <View style={styles.rowWrap}>
            {['hourly', 'fixed'].map(type => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.radio,
                  form.payType === type && styles.radioSelected,
                ]}
                onPress={() => handleChange('payType', type)}>
                <Text
                  style={
                    form.payType === type
                      ? styles.radioTextSelected
                      : styles.radioText
                  }>
                  {type === 'hourly' ? 'Hourly Rate' : 'Fixed'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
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
              onPress={step === 1 ? handlePrev : () => null}
            />
            <CustomButton
              title={step === 2 ? 'Publish Job' : 'Next'}
              onPress={handleNext}
            />
          </>
        ) : (
          <>
            <View style={{flex: 1}} />
            <CustomButton
              title={step === 2 ? 'Publish Job' : 'Next'}
              onPress={handleNext}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, padding: 16, backgroundColor: '#fff'},
  label: {fontSize: 14, marginVertical: 4},
  inputWrapper: {marginBottom: 12},
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: '#000',
  },
  multiline: {height: 100, textAlignVertical: 'top'},
  error: {color: 'red', fontSize: 12, marginTop: 2},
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
  skillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  chip: {
    backgroundColor: '#eee',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  radio: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    marginRight: 10,
  },
  radioSelected: {
    backgroundColor: '#FCA311',
    borderColor: '#FCA311',
  },
  radioText: {color: '#333'},
  radioTextSelected: {color: '#fff'},
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 20,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
});

export default CreateNewJobSection;
