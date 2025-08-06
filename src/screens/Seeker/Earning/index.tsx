import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';

const SeekerEarning = () => {
  return (
    <SeekerHeaderWrapper headerTitle="Earning">
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
        <Text>Seeker Earning Management</Text>
      </View>
    </SeekerHeaderWrapper>
  );
};

export default SeekerEarning;

const styles = StyleSheet.create({});
