import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ProfileScreen from '@/screens/Common/ProfileScreen';
import UpdateProfile from '@/screens/Common/UpdateProfile';
import SeekerTabsNavigator from '../SeekerTabsNavigator';
import SeekerJobDetails from '@/screens/Seeker/JobDetails';
import SavedSearches from '@/screens/Seeker/SavedSearches';
import SeekerShiftDetails from '@/screens/Seeker/ShiftDetails';
import NotificationsScreen from '@/screens/Seeker/Notifications';
import ReviewRating from '@/screens/Common/ReviewRating';

const Stack = createNativeStackNavigator();

export default function SeekerNavigator() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="Tabs" component={SeekerTabsNavigator} />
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
        name="SeekerJobDetails"
        component={SeekerJobDetails}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="SavedSearches"
        component={SavedSearches}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="SeekerShiftDetails"
        component={SeekerShiftDetails}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="ReviewRating"
        component={ReviewRating}
        options={{headerShown: false}}
      />
    </Stack.Navigator>
  );
}
