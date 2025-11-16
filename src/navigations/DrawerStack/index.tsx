// navigations/OnboardingDrawer.tsx
import React from 'react';
import {Dimensions, TouchableOpacity} from 'react-native';
import {createDrawerNavigator} from '@react-navigation/drawer';
import Feather from 'react-native-vector-icons/Feather';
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
        drawerInactiveTintColor: '#6B7280',
        drawerStyle: {
          width: Dimensions.get('window').width * 0.85,
          backgroundColor: '#F9FAFB',
        },
        drawerType: 'front',
        overlayColor: 'rgba(0, 0, 0, 0.5)',
      }}>
      {/* Single screen that hosts all tabs */}
      <Drawer.Screen name="Tabs" component={ListerTabsNavigator} />

      {/* Non‑tab extra screens */}
      <Drawer.Screen
        name="Profile"
        component={ProfileScreen}
        options={{drawerLabel: 'Profile', headerShown: false}}
      />
      <Drawer.Screen
        name="Create New JobSection"
        component={CreateNewJobSection}
        options={({navigation}) => ({
          drawerLabel: 'CreateNewJobSection',
          headerShown: true,
          title: 'Post A Job',
          headerBackTitleVisible: false,
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{paddingLeft: 16, paddingRight: 8}}
              activeOpacity={0.7}>
              <Feather name="arrow-left" size={24} color="#111827" />
            </TouchableOpacity>
          ),
        })}
      />
    </Drawer.Navigator>
  );
}
