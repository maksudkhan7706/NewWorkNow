// navigations/OnboardingDrawer.tsx
import React from 'react';
import {createDrawerNavigator} from '@react-navigation/drawer';
import ProfileScreen from '@/screens/Common/ProfileScreen';
import CustomDrawerContent from './CustomDrawerContent';
import ListerTabsNavigator from '../ListerTabsNavigator';
import CreateNewJobSection from '@/screens/Lister/CreateNewJobSection';

const Drawer = createDrawerNavigator();
export type RootDrawerParamList = {
  Tabs: {screen?: 'Dashboard' | 'Jobs' | 'Applications' | 'ShiftManagement'};
  Profile: undefined;
};

export default function OnboardingDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={props => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: '#FCA311',
        drawerInactiveTintColor: '#333',
      }}>
      {/* Single screen that hosts all tabs */}
      <Drawer.Screen name="Tabs" component={ListerTabsNavigator} />

      {/* Non‑tab extra screens */}
      <Drawer.Screen
        name="Profile"
        component={ProfileScreen}
        options={{drawerLabel: 'Profile', headerShown: true}}
      />
      <Drawer.Screen
        name="Create New JobSection"
        component={CreateNewJobSection}
        options={{drawerLabel: 'CreateNewJobSection', headerShown: true}}
      />
    </Drawer.Navigator>
  );
}
