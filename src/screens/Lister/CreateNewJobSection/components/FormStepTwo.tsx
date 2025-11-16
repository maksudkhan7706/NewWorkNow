// FormStepTwo.tsx
import React from 'react';
import {View, TextInput, TouchableOpacity, Switch, StyleSheet, Dimensions} from 'react-native';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import Typography from '@/components/ui/Typography';
import CustomDropdown from '@/components/ui/CustomDropdown';
import Feather from 'react-native-vector-icons/Feather';

type Props = {
  form: any;
  errors: any;
  handleChange: (key: string, value: any) => void;
  skillInput: string;
  setSkillInput: (val: string) => void;
  handleAddSkill: () => void;
  handleRemoveSkill: (skill: string) => void;
  value: number;
  setValue: (val: number) => void;
  experienceOptions: any[];
  educationOptions: any[];
};

const FormStepTwo: React.FC<Props> = ({
  form,
  errors,
  handleChange,
  skillInput,
  setSkillInput,
  handleAddSkill,
  handleRemoveSkill,
  value,
  setValue,
  experienceOptions,
  educationOptions,
}) => {
  return (
    <View style={styles.container}>
      {/* Candidate Preferences */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="user-check" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Candidate Preferences</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Required Skills *</Typography>
            <TextInput
              placeholder="Add a skill and press Enter"
              style={styles.input}
              value={skillInput}
              onChangeText={setSkillInput}
              onSubmitEditing={handleAddSkill}
              placeholderTextColor="#9CA3AF"
            />
            <View style={styles.skillWrap}>
              {form?.skills?.map((skill: string) => (
                <TouchableOpacity
                  key={skill}
                  style={styles.chip}
                  onPress={() => handleRemoveSkill(skill)}
                  activeOpacity={0.7}>
                  <Typography style={styles.chipText}>{skill}</Typography>
                  <Feather name="x" size={14} color="#6B7280" style={styles.chipIcon} />
                </TouchableOpacity>
              ))}
            </View>
            {errors.skills && (
              <Typography style={styles.errorText}>{errors.skills}</Typography>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Experience Level *</Typography>
            <CustomDropdown
              placeholder="Select Experience Level"
              value={form.experience}
              onValueChange={v => handleChange('experience', v)}
              items={experienceOptions}
              error={errors.experience}
              style={styles.dropdown}
            />
          </View>

          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Education/Certifications *</Typography>
            <CustomDropdown
              placeholder="Select Education/Certifications"
              value={form.education}
              onValueChange={v => handleChange('education', v)}
              items={educationOptions}
              error={errors.education}
              style={styles.dropdown}
            />
          </View>

          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Preferred Shift</Typography>
            <View style={styles.radioGroup}>
              {['Morning', 'Evening', 'Night'].map(shift => (
                <TouchableOpacity
                  key={shift}
                  style={styles.radioOption}
                  onPress={() => handleChange('preferredShift', shift)}
                  activeOpacity={0.7}>
                  <View style={styles.radioContainer}>
                    <View style={styles.outerCircle}>
                      {form.preferredShift === shift && (
                        <View style={styles.innerCircle} />
                      )}
                    </View>
                    <Typography style={styles.radioText}>{shift}</Typography>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Min Match Score: {value}%</Typography>
            <View style={styles.sliderContainer}>
              <MultiSlider
                values={[value]}
                sliderLength={Dimensions.get('window').width - 100}
                min={0}
                max={100}
                step={50}
                selectedStyle={{backgroundColor: '#FCA311'}}
                unselectedStyle={{backgroundColor: '#E5E7EB'}}
                markerStyle={{
                  backgroundColor: '#FCA311',
                  height: 24,
                  width: 24,
                  marginTop: 2,
                  borderWidth: 2,
                  borderColor: '#fff',
                }}
                trackStyle={{height: 8, borderRadius: 4}}
                onValuesChange={vals => {
                  let val = vals[0];
                  if (val < 25) val = 0;
                  else if (val < 75) val = 50;
                  else val = 100;
                  setValue(val);
                }}
              />
              <View style={styles.sliderLabels}>
                <Typography style={styles.sliderLabelText}>0%</Typography>
                <Typography style={styles.sliderLabelText}>50%</Typography>
                <Typography style={styles.sliderLabelText}>100%</Typography>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Smart Features */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="zap" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Smart Features</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.switchRow}>
            <View style={styles.switchContent}>
              <Typography style={styles.switchTitle}>
                Enable Smart Recommendations
              </Typography>
              <Typography style={styles.switchDescription}>
                Automatically suggest best-matched candidates
              </Typography>
            </View>
            <Switch
              value={form.enableSmart}
              onValueChange={v => handleChange('enableSmart', v)}
              trackColor={{false: '#E5E7EB', true: '#FCA311'}}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.switchRow, styles.switchRowLast]}>
            <View style={styles.switchContent}>
              <Typography style={styles.switchTitle}>
                Auto Shortlist Top Candidates
              </Typography>
              <Typography style={styles.switchDescription}>
                Automatically shortlist top 5 matching candidates
              </Typography>
            </View>
            <Switch
              value={form.shortlisting}
              onValueChange={v => handleChange('shortlisting', v)}
              trackColor={{false: '#E5E7EB', true: '#FCA311'}}
              thumbColor="#fff"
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
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#fff',
    marginBottom: 12,
  },
  skillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7E6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  chipText: {
    fontSize: 13,
    color: '#FCA311',
    fontWeight: '500',
    marginRight: 6,
  },
  chipIcon: {
    marginLeft: 2,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 6,
    marginLeft: 4,
  },
  dropdown: {
    marginBottom: 0,
  },
  radioGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  radioOption: {
    marginRight: 16,
    marginBottom: 12,
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  outerCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  innerCircle: {
    height: 10,
    width: 10,
    borderRadius: 5,
    backgroundColor: '#FCA311',
  },
  radioText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  sliderContainer: {
    marginTop: 8,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: 8,
  },
  sliderLabelText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  switchRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  switchContent: {
    flex: 1,
    marginRight: 16,
  },
  switchTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  switchDescription: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '400',
    lineHeight: 18,
  },
});

export default React.memo(FormStepTwo);
