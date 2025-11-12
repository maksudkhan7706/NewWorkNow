import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import OnboardingDrawer from '../DrawerStack';
import ProfileScreen from '@/screens/Common/ProfileScreen';
import CreateNewJobSection from '@/screens/Lister/CreateNewJobSection';
import JobDetails from '@/screens/Lister/JobDetails';
import ApplicationDetails from '@/screens/Lister/ApplicationDetails';
import ShiftDetails from '@/screens/Lister/ShiftDetails';
import SeekerDetails from '@/screens/Lister/SeekerDetails';
import UpdateJob from '@/screens/Lister/UpdateJob';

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
      <Stack.Screen
        name="JobDetails"
        component={JobDetails}
        options={{headerShown: true, title: 'Job Details'}}
      />
      <Stack.Screen
        name="ApplicationDetails"
        component={ApplicationDetails}
        options={{headerShown: true, title: 'Application Details'}}
      />
      <Stack.Screen
        name="ShiftDetails"
        component={ShiftDetails}
        options={{headerShown: true, title: 'Shift Details'}}
      />
      <Stack.Screen
        name="SeekerDetails"
        component={SeekerDetails}
        options={{headerShown: true, title: 'Seeker Details'}}
      />
      <Stack.Screen
        name="UpdateJob"
        component={UpdateJob}
        options={{headerShown: true, title: 'Update Job'}}
      />
    </Stack.Navigator>
  );
}
