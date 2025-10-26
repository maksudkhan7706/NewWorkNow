// App.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AuthStack from '@/navigations/AuthStack';
import ListerNavigator from '@/navigations/ListerNavigator';
import SeekerNavigator from '@/navigations/SeekerNavigator';
import { useSelector } from 'react-redux'; // or your preferred state management
import {
  selectIsAuthenticated,
  selectUserRole,
} from '@/store/slices/user.selector';
import { Role } from '@/types/app';

export default function App() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const role = useSelector(selectUserRole); // 'seeker' or 'lister'

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthStack />
      ) : role === Role.GigSeeker ? (
        <SeekerNavigator />
      ) : role === Role.GigLister ? (
        <ListerNavigator />
      ) : (
        <AuthStack /> // fallback if role is invalid
      )}
    </NavigationContainer>
  );
}
