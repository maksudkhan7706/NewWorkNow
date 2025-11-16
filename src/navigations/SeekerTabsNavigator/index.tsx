// navigations/MainTabsNavigator.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View, Platform } from 'react-native';
import SeekerDashboard from '@/screens/Seeker/Dashboard';
import SeekerJob from '@/screens/Seeker/Job';
import SeekerShift from '@/screens/Seeker/Shift';
import SeekerEarning from '@/screens/Seeker/Earning';
import SeekerApplication from '@/screens/Seeker/Application';
import ProfileScreen from '@/screens/Common/ProfileScreen';
import Feather from 'react-native-vector-icons/Feather';

const Tab = createBottomTabNavigator();

export default function SeekerTabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FCA311',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: styles.tabBarStyle,
        tabBarLabelStyle: styles.tabBarLabelStyle,
        tabBarIconStyle: styles.tabBarIconStyle,
      }}>
      <Tab.Screen
        name="Dashboard"
        component={SeekerDashboard}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="grid" size={22} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Jobs"
        component={SeekerJob}
        options={{
          tabBarLabel: 'Jobs',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="briefcase" size={22} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="ShiftManagement"
        component={SeekerShift}
        options={{
          tabBarLabel: 'Shifts',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="clock" size={22} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="SeekerEarning"
        component={SeekerEarning}
        options={{
          tabBarLabel: 'Earnings',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="dollar-sign" size={22} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Application"
        component={SeekerApplication}
        options={{
          tabBarLabel: 'Applications',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="file-text" size={22} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          headerShown: true,
          title: 'Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
              <Feather name="user" size={22} color={focused ? '#FCA311' : '#9CA3AF'} />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarStyle: {
    height: Platform.OS === 'ios' ? 85 : 65,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: 'absolute',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingHorizontal: 4,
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
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 0,
  },
  tabBarIconStyle: {
    marginTop: 0,
    marginBottom: 0,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    marginBottom: 2,
  },
  activeIconContainer: {
    backgroundColor: '#FFF7E6',
  },
});
