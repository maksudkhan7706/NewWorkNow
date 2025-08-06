import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';

const SeekerJob = () => {
  return (
    <SeekerHeaderWrapper headerTitle="Job Management">
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <Text>Seeker Job Management</Text>
      </View>
    </SeekerHeaderWrapper>
  );
};

export default SeekerJob;

const styles = StyleSheet.create({});
