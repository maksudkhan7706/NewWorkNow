import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';

const SeekerDashboard = () => {
  return (
    <SeekerHeaderWrapper headerTitle="Dashboard">
      <View style={{flex: 1, alignItems: 'center',justifyContent:"center"}}>
        <Text>SeekerDashboard</Text>
      </View>
    </SeekerHeaderWrapper>
  );
};

export default SeekerDashboard;

const styles = StyleSheet.create({});
