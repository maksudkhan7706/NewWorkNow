import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import OnboardingDrawer from '../DrawerStack';
import ProfileScreen from '@/screens/Common/ProfileScreen';
import CreateNewJobSection from '@/screens/Lister/CreateNewJobSection';

const Stack = createNativeStackNavigator();

export default function ListerNavigator() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="OnboardingFlow" component={OnboardingDrawer} />
      <Stack.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={{headerShown: true, title: 'Profile'}}
      />
      <Stack.Screen
        name="CreateNewJobSection"
        component={CreateNewJobSection}
        options={{headerShown: true, title: 'Post A Job'}}
      />
    </Stack.Navigator>
  );
}
