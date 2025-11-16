import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import OnboardingDrawer from '../DrawerStack';
import ProfileScreen from '@/screens/Common/ProfileScreen';
import UpdateProfile from '@/screens/Common/UpdateProfile';
import CreateNewJobSection from '@/screens/Lister/CreateNewJobSection';
import JobDetails from '@/screens/Lister/JobDetails';
import ApplicationDetails from '@/screens/Lister/ApplicationDetails';
import ShiftDetails from '@/screens/Lister/ShiftDetails';
import SeekerDetails from '@/screens/Lister/SeekerDetails';
import UpdateJob from '@/screens/Lister/UpdateJob';
import CreateShift from '@/screens/Lister/CreateShift';
import UpdateShift from '@/screens/Lister/UpdateShift';
import ReviewRating from '@/screens/Common/ReviewRating';
import PaymentsScreen from '@/screens/Lister/Payments';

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
        name="UpdateProfile"
        component={UpdateProfile}
        options={{headerShown: true, title: 'Update Profile'}}
      />
      <Stack.Screen
        name="CreateNewJobSection"
        component={CreateNewJobSection}
        options={{
          headerShown: true,
          title: 'Post A Job',
          headerBackTitleVisible: false,
          headerLeftContainerStyle: {paddingLeft: 8},
        }}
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
      <Stack.Screen
        name="CreateShift"
        component={CreateShift}
        options={{headerShown: true, title: 'Create A Shift'}}
      />
      <Stack.Screen
        name="UpdateShift"
        component={UpdateShift}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="ReviewRating"
        component={ReviewRating}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="Payments"
        component={PaymentsScreen}
        options={{headerShown: false}}
      />
    </Stack.Navigator>
  );
}
