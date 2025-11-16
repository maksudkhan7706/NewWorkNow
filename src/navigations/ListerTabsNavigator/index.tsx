// navigations/MainTabsNavigator.tsx
import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {StyleSheet, View, Platform} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';

import DashboardScreen from '@/screens/Lister/Dashboard';
import JobManagement from '@/screens/Lister/JobManagement';
import ApplicationManagement from '@/screens/Lister/ApplicationManagement';
import ShiftManagement from '@/screens/Lister/ShiftManagement';
import GigSeekerManagement from '@/screens/Lister/GigSeekerManagement';

const Tab = createBottomTabNavigator();

export default function MainTabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FCA311',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          height: Platform.OS === 'ios' ? 88 : 70,
          backgroundColor: '#fff',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          position: 'absolute',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: {width: 0, height: -2},
              shadowOpacity: 0.1,
              shadowRadius: 8,
            },
            android: {
              elevation: 8,
            },
          }),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 4,
        },
        tabBarIconStyle: {
          marginTop: 4,
        },
      }}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({focused, color}) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="grid" size={20} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Jobs"
        component={JobManagement}
        options={{
          tabBarLabel: 'Jobs',
          tabBarIcon: ({focused, color}) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="briefcase" size={20} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Applications"
        component={ApplicationManagement}
        options={{
          tabBarLabel: 'Applications',
          tabBarIcon: ({focused, color}) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="file-text" size={20} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="ShiftManagement"
        component={ShiftManagement}
        options={{
          tabBarLabel: 'Shifts',
          tabBarIcon: ({focused, color}) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="clock" size={20} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="GigSeekerManagement"
        component={GigSeekerManagement}
        options={{
          tabBarLabel: 'Gig Seeker',
          tabBarIcon: ({focused, color}) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="users" size={20} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  activeIconContainer: {
    backgroundColor: '#FFF7E6',
  },
});
