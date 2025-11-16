// FormStepThree.tsx
import React from 'react';
import {View, TouchableOpacity, StyleSheet, Dimensions} from 'react-native';
import Typography from '@/components/ui/Typography';
import Feather from 'react-native-vector-icons/Feather';
import Input from './Input';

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
    <View style={styles.container}>
      {/* Job Description */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="file-text" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Job Description</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Description *</Typography>
            <Input
              placeholder="Describe the job responsibilities, requirements, and expectations..."
              multiline
              value={form?.description as string}
              onChangeText={v => handleChange('description' as keyof T, v as any)}
              error={errors.description}
              style={styles.input}
              inputStyle={styles.multilineInput}
            />
          </View>
        </View>
      </View>

      {/* Pay Details */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="dollar-sign" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Pay Details</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Payment Type</Typography>
            <View style={styles.radioGroup}>
              {['hourly', 'fixed'].map(type => (
                <TouchableOpacity
                  key={type}
                  style={styles.radioOption}
                  onPress={() => handleChange('payType' as keyof T, type as any)}
                  activeOpacity={0.7}>
                  <View style={styles.radioContainer}>
                    <View style={styles.outerCircle}>
                      {form.payType === type && (
                        <View style={styles.innerCircle} />
                      )}
                    </View>
                    <Typography style={styles.radioText}>
                      {type === 'hourly' ? 'Hourly Rate' : 'Fixed Amount'}
                    </Typography>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Amount *</Typography>
            <Input
              placeholder="0.00"
              value={form.amount?.toString() || ''}
              onChangeText={v => handleChange('amount' as keyof T, v as any)}
              error={errors.amount}
              style={styles.amountInput}
              keyboardType="numeric"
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
  multilineInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  amountInput: {
    width: Dimensions.get('window').width < 375 ? '100%' : '50%',
    marginBottom: 0,
  },
  radioGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  radioOption: {
    marginRight: 24,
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
});

export default React.memo(FormStepThree);
