// FormStepTwo.tsx
import React from 'react';
import {View, Text, TextInput, TouchableOpacity, Switch} from 'react-native';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import Typography from '@/components/ui/Typography';
import CustomDropdown from '@/components/ui/CustomDropdown';
import {StyleSheet} from 'react-native';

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
    <>
      <View style={styles.stepCardConatiner}>
        <Typography style={{marginBottom: 15}}>
          Candidate Preferences
        </Typography>

        <Text style={styles.label}>Required Skills</Text>
        <TextInput
          placeholder="Add a skill and press Enter"
          style={styles.input}
          value={skillInput}
          onChangeText={setSkillInput}
          onSubmitEditing={handleAddSkill}
        />
        <View style={styles.skillWrap}>
          {form?.skills?.map((skill: string) => (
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
          label="Experience Level"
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

        <Text style={styles.label}>Preferred Shift</Text>
        <View style={styles.rowWrap}>
          {['Morning', 'Evening', 'Night'].map(shift => (
            <TouchableOpacity
              key={shift}
              style={styles.radioContainer}
              onPress={() => handleChange('preferredShift', shift)}>
              <View style={styles.outerCircle}>
                {form.preferredShift === shift && (
                  <View style={styles.innerCircle} />
                )}
              </View>
              <Text style={styles.radioText}>{shift}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, {marginTop: 25}]}>Min Match Score%</Text>
        <MultiSlider
          values={[value]}
          sliderLength={350}
          min={0}
          max={100}
          step={50}
          selectedStyle={{backgroundColor: '#F59E0B'}}
          unselectedStyle={{backgroundColor: '#E5E7EB'}}
          markerStyle={{
            backgroundColor: '#F59E0B',
            height: 22,
            width: 22,
            marginTop: 4,
          }}
          trackStyle={{height: 6, borderRadius: 4}}
          onValuesChange={vals => {
            let val = vals[0];
            if (val < 25) val = 0;
            else if (val < 75) val = 50;
            else val = 100;
            setValue(val);
          }}
        />
        <View style={styles.sliderLabels}>
          <Text>0%</Text>
          <Text>50%</Text>
          <Text>100%</Text>
        </View>
      </View>

      <View style={[styles.stepCardConatiner, {marginTop: 25}]}>
        <Typography style={{marginBottom: 25, marginTop: 5}}>
          Candidate Preferences
        </Typography>

        <View style={styles.switchRow}>
          <View>
            <Text>Enable Smart Recommendations</Text>
            <Text style={[styles.label, {fontSize: 13}]}>
              Automatically suggest best-matched candidates
            </Text>
          </View>
          <Switch
            value={form.enableSmart}
            onValueChange={v => handleChange('enableSmart', v)}
          />
        </View>

        <View style={styles.switchRow}>
          <View>
            <Text>Auto Shortlist top Candidates</Text>
            <Text style={[styles.label, {fontSize: 13}]}>
              Automatically shortlist top 5 matching candidates
            </Text>
          </View>
          <Switch
            value={form.shortlisting}
            onValueChange={v => handleChange('shortlisting', v)}
          />
        </View>
      </View>
    </>
  );
};

export default React.memo(FormStepTwo);
const styles = StyleSheet.create({
  label: {fontSize: 14, marginVertical: 4, fontWeight: '200'},
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: '#000',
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
  radioText: {color: '#333'},
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    gap: 12,
  },
  error: {color: 'red', fontSize: 12, marginTop: 2},
  stepCardConatiner: {
    padding: 10,
    backgroundColor: '#fff',
    borderWidth: 0.5,
    borderColor: '#D1D5DB',
    borderRadius: 5,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Shadow for Android
    elevation: 1,
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  outerCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#000',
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
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
});
