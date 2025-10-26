// FormStepThree.tsx
import React from 'react';
import {View, Text, TouchableOpacity} from 'react-native';
import Typography from '@/components/ui/Typography';
import Input from './Input';
import {StyleSheet} from 'react-native';

type Props<T> = {
  form: any;
  errors: {[key: string]: string};
  handleChange: <K extends keyof T>(key: K, value: T[K]) => void;
};

const FormStepThree = <T extends {}>({
  form,
  errors,
  handleChange,
}: Props<T>) => {
  return (
    <>
      <View style={styles.stepCardConatiner}>
        <Typography style={{marginBottom: 20, marginTop: 5}}>
          Job Description
        </Typography>
        <Input
          placeholder="Describe the job responsibilities, requirements, and expectations..."
          multiline
          value={form?.description as string}
          onChangeText={v => handleChange('description' as keyof T, v as any)}
          error={errors.description}
          inputStyle={{width: '100%', marginTop: 10}}
        />
      </View>

      <View style={[styles.stepCardConatiner, {marginTop: 20}]}>
        <Typography style={{marginBottom: 20, marginTop: 5}}>
          Pay Detail
        </Typography>

        <View
          style={[
            styles.rowWrap,
            {
              justifyContent: 'space-between',
              paddingHorizontal: 20,
              marginBottom: 20,
            },
          ]}>
          {['hourly', 'fixed'].map(type => (
            <TouchableOpacity
              key={type}
              style={styles.radioContainer}
              onPress={() => handleChange('payType' as keyof T, type as any)}>
              <View style={styles.outerCircle}>
                {form.payType === type && <View style={styles.innerCircle} />}
              </View>
              <Text style={[styles.radioText, {paddingHorizontal: 10}]}>
                {type === 'hourly' ? 'Hourly Rate' : 'Fixed'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Input
          placeholder="0:00"
          label="Amount"
          value={form.amount as string}
          onChangeText={v => handleChange('amount' as keyof T, v as any)}
          error={errors.amount}
          style={{width: '50%'}}
          keyboardType="numeric"
        />
      </View>
    </>
  );
};

export default React.memo(FormStepThree);
const styles = StyleSheet.create({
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

  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    gap: 12,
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
  radioText: {color: '#333'},
});
