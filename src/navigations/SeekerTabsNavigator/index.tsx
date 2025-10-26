// navigations/MainTabsNavigator.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Image, StyleSheet, View } from 'react-native';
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
        tabBarStyle: { ...styles._tabBarStyle },
        tabBarLabelStyle: { ...styles._tabBarLabelStyle },
        tabBarIconStyle: { ...styles._tabBarIconStyle },
      }}>
      <Tab.Screen
        name="Dashboard"
        component={SeekerDashboard}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconBackground, { backgroundColor: focused ? '#F4A420' : '#fff' }]}>
              <Image
                source={require('@/assets/images/dashboard.png')}
                style={[styles.icon, { tintColor: '#15443F' }]}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Jobs"
        component={SeekerJob}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconBackground, { backgroundColor: focused ? '#F4A420' : '#fff' }]}>
              <Image
                source={require('@/assets/images/jobManagement.png')}
                style={[styles.icon, { tintColor: '#15443F' }]}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="ShiftManagement"
        component={SeekerShift}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconBackground, { backgroundColor: focused ? '#F4A420' : '#fff' }]}>
              <Image
                source={require('@/assets/images/shiftManagement.png')}
                style={[styles.icon, { tintColor: '#15443F' }]}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="SeekerEarning"
        component={SeekerEarning}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconBackground, { backgroundColor: focused ? '#F4A420' : '#fff' }]}>
              <Image
                source={require('@/assets/images/Union.png')}
                style={[styles.icon, { tintColor: '#15443F' }]}
              />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="SeekerChat"
        component={SeekerChat}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused, color }) => (
            <View style={[styles.iconBackground, { backgroundColor: focused ? '#F4A420' : '#fff' }]}>
              <Image
                source={require('@/assets/images/userProfile.png')}
                style={[styles.icon, { tintColor: '#15443F' }]}
              />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  _tabBarStyle: {
    height: 100,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: 'absolute',
    borderTopWidth: 1,
    borderTopColor: '#fff',
  },

  _tabBarLabelStyle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  _tabBarIconStyle: {
    marginTop: 10,
    marginBottom: 5,
  },
  iconBackground: {
    alignItems: 'center',
    backgroundColor: "#F4A420",
    padding: 10,
    borderRadius: 3,
    marginTop: 10
  },
  icon: { width: 25, height: 25, resizeMode: 'contain' },
});
