import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import LoginScreen from '@/screens/Common/Auth/LoginScreen';
import LoginWithPhone from '@/screens/Common/Auth/LoginWithPhone';
import SignupScreen from '@/screens/Common/Auth/SignupScreen';
import OtpScreen from '@/screens/Common/Auth/OtpScreen';
import HomeScreen from '@/screens/Common/Auth/Home';
import ForgotPasswordScreen from '@/screens/Common/Auth/ForgotPasswordScreen';

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{headerShown: false}}
      initialRouteName="HomeScreen">
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen
        name="ForgotPasswordScreen"
        component={ForgotPasswordScreen}
      />
      <Stack.Screen name="LoginWithPhone" component={LoginWithPhone} />
      <Stack.Screen name="SignupScreen" component={SignupScreen} />
      <Stack.Screen name="OtpScreen" component={OtpScreen} />
    </Stack.Navigator>
  );
}
