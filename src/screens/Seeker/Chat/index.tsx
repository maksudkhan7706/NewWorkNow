import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';

const SeekerChat = () => {
  return (
    <SeekerHeaderWrapper headerTitle="Chat">
      <View style={{flex: 1, alignItems: 'center',justifyContent:"center"}}>
        <Text>SeekerChat</Text>
      </View>
    </SeekerHeaderWrapper>
  );
};

export default SeekerChat;

const styles = StyleSheet.create({});
