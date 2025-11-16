import React from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import {RootStackParamList} from '@/utils/intefaces';

const SetupCard = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const steps = [
    {label: 'Add work site', done: true},
    {label: 'Add team members', done: true},
    {label: 'Add payment method', done: false},
    {label: 'Verify business details', done: false},
  ];

  const completedSteps = steps.filter(s => s.done).length;

  return (
    <LinearGradient
      colors={['#3B82F6', '#8B5CF6']}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 0}}
      style={styles.card}>
      <Typography style={styles.title}>Complete Your Setup</Typography>
      <Typography style={styles.subtitle}>
        {completedSteps} of {steps.length} steps completed
      </Typography>

      {steps.map((step, index) => (
        <View key={index} style={styles.stepRow}>
          <View style={[styles.iconWrapper, step.done && styles.iconDone]}>
            {step.done ? (
              <Feather name="check" size={14} color="#fff" />
            ) : (
              <View style={styles.emptyCircle} />
            )}
          </View>
          <Typography
            style={[styles.stepText, step.done && styles.stepTextDone]}>
            {step.label}
          </Typography>
        </View>
      ))}

      <TouchableOpacity
        style={styles.button}
        activeOpacity={0.8}
        onPress={() => {
          // Navigate to Profile screen
          (navigation as any).navigate('ProfileScreen');
        }}>
        <Typography style={styles.buttonText}>Continue Setup</Typography>
      </TouchableOpacity>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    marginBottom: 16,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconWrapper: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconDone: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  emptyCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  stepText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 15,
    flex: 1,
  },
  stepTextDone: {
    color: '#fff',
    fontWeight: '600',
  },
  button: {
    marginTop: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  buttonText: {
    color: '#3B82F6',
    fontSize: 15,
    fontWeight: '600',
  },
});

export default SetupCard;

