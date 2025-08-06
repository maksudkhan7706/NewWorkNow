// navigations/MainTabsNavigator.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Image, StyleSheet } from 'react-native';

import SeekerDashboard from '@/screens/Seeker/Dashboard';
import SeekerJob from '@/screens/Seeker/Job';
import SeekerShift from '@/screens/Seeker/Shift';
import SeekerEarning from '@/screens/Seeker/Earning';
import SeekerChat from '@/screens/Seeker/Chat';

const Tab = createBottomTabNavigator();

export default function SeekerTabsNavigator() {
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
          borderTopColor: '#fff',
          //   elevation: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
          marginBottom: 6,
        },
        tabBarIconStyle: {
          marginTop: 10,
          marginBottom: 5,
        },
      }}>
      <Tab.Screen
        name="Dashboard"
        component={SeekerDashboard}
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
        component={SeekerJob}
        options={{
          tabBarLabel: 'Job',
          tabBarIcon: ({color}) => (
            <Image
              source={require('@/assets/images/jobManagement.png')}
              style={[styles.icon, {tintColor: color}]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="ShiftManagement"
        component={SeekerShift}
        options={{
          tabBarLabel: 'Shift',
          tabBarIcon: ({color}) => (
            <Image
              source={require('@/assets/images/shiftManagement.png')}
              style={[styles.icon, {tintColor: color}]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="SeekerEarning"
        component={SeekerEarning}
        options={{
          tabBarLabel: 'Earning',
          tabBarIcon: ({color}) => (
            <Image
              source={require('@/assets/images/gigSeekerManagement.png')}
              style={[styles.icon, {tintColor: color}]}
            />
          ),
        }}
      />
      <Tab.Screen
        name="SeekerChat"
        component={SeekerChat}
        options={{
          tabBarLabel: 'Chat',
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
  icon: {width: 25, height: 25, resizeMode: 'contain'},
});
