import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import {RootStackParamList} from '@/utils/intefaces';

const SetupCard = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const steps = [
    { label: 'Add Work Experience', done: true },
    { label: 'Set Availability', done: true },
    { label: 'Set Preferred Work Locations', done: false },
    { label: 'Upload Identity', done: false },
  ];

  const completedSteps = steps.filter(s => s.done).length;

  return (
    <LinearGradient
      colors={['#4f8ef7', '#6a5be2']} // gradient color
      style={styles.card}
    >
      <Text style={styles.title}>Complete Your Setup</Text>
      <Text style={styles.subtitle}>
        {completedSteps} of {steps.length} steps completed
      </Text>

      {steps.map((step, index) => (
        <View key={index} style={styles.stepRow}>
          <View style={[styles.iconWrapper, step.done && styles.iconDone]}>
            <Icon
              name={step.done ? 'check' : 'circle'}
              size={16}
              color={step.done ? '#fff' : '#6b7280'}
            />
          </View>
          <Text
            style={[styles.stepText, step.done && styles.stepTextDone]}
          >
            {step.label}
          </Text>
        </View>
      ))}

      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          // Navigate to Profile screen
          const parent = navigation.getParent();
          if (parent?.getState()?.type === 'tab') {
            parent.navigate('Profile');
          } else {
            navigation.navigate('ProfileScreen');
          }
        }}
        activeOpacity={0.8}>
        <Text style={styles.buttonText}>Continue Setup</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    marginVertical: 20,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    color: '#e0e0e0',
    marginBottom: 16,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconWrapper: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#6b7280',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  iconDone: {
    backgroundColor: '#34d399',
    borderColor: '#34d399',
  },
  stepText: {
    color: '#e5e7eb',
    fontSize: 15,
  },
  stepTextDone: {
    color: '#fff',
    fontWeight: '600',
  },
  button: {
    marginTop: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#4f8ef7',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SetupCard;
