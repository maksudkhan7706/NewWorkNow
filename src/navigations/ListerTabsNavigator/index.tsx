// navigations/MainTabsNavigator.tsx
import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Image, StyleSheet} from 'react-native';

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
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          height: 90,
          backgroundColor: '#fff',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          position: 'absolute',
          borderTopWidth: 1,
          borderTopColor:'#fff',
        //   elevation: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
          marginBottom: 6,
        },
        tabBarIconStyle: {
          marginTop: 10,
          marginBottom:5
        },
      }}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({color}) => (
            <Image
              source={require('@/assets/images/dashboard.png')}
              style={[styles.icon, {tintColor: color}]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Jobs"
        component={JobManagement}
        options={{
          tabBarLabel: 'Jobs',
          tabBarIcon: ({color}) => (
            <Image
              source={require('@/assets/images/jobManagement.png')}
              style={[styles.icon, {tintColor: color}]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Applications"
        component={ApplicationManagement}
        options={{
          tabBarLabel: 'Applications',
          tabBarIcon: ({color}) => (
            <Image
              source={require('@/assets/images/applicationManagement.png')}
              style={[styles.icon, {tintColor: color}]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="ShiftManagement"
        component={ShiftManagement}
        options={{
          tabBarLabel: 'Shifts',
          tabBarIcon: ({color}) => (
            <Image
              source={require('@/assets/images/shiftManagement.png')}
              style={[styles.icon, {tintColor: color}]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="GigSeekerManagement"
        component={GigSeekerManagement}
        options={{
          tabBarLabel: 'Gig Seeker',
          tabBarIcon: ({color}) => (
            <Image
              source={require('@/assets/images/gigSeekerManagement.png')}
              style={[styles.icon, {tintColor: color}]}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  icon: {width: 25, height: 25,resizeMode:'contain'},
});
