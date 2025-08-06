import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';

const SeekerShift = () => {
  return (
    <SeekerHeaderWrapper headerTitle="Shift Management">
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <Text>Seeker Shift Management</Text>
      </View>
    </SeekerHeaderWrapper>
  );
};

export default SeekerShift;

const styles = StyleSheet.create({});
