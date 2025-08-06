import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileScreen from '@/screens/Common/ProfileScreen';
import SeekerTabsNavigator from '../SeekerTabsNavigator';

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
    </Stack.Navigator>
  );
}
