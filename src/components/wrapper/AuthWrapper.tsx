import React from 'react';
import {
  KeyboardAvoidingView,
  StyleSheet,
  TouchableOpacity,
  View,
  Platform,
  Dimensions,
} from 'react-native';
import {ScrollView} from 'react-native';
import BackArrow from '@/components/ui/BackArrow';
import BlurContainer from '../BlurContainer';

const {width, height} = Dimensions.get('window');

type AuthWrapperProps = {
  children: React.ReactNode;
};
const AuthWrapper = ({children}: AuthWrapperProps) => {
  return (
    <BlurContainer>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableOpacity style={styles.backButton}>
          <BackArrow />
        </TouchableOpacity>
        <View>{children}</View>
      </KeyboardAvoidingView>
    </BlurContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    color: '#15443F',
    paddingHorizontal: '5%',
  },

  backButton: {
    position: 'absolute',
    top: height * 0.06,
    left: '5%',
  },
});

export default AuthWrapper;
