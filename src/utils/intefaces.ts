import {Role} from '@/types/app';

export type RootStackParamList = {
  OnboardingFlow: undefined;
  OtpScreen: {email: string; role?: Role};
  LoginWithPhone: undefined;
  LoginScreen: {role: Role};
  UserOnboardingScreen: undefined;
  ForgotPasswordScreen: {role?: Role};
  HomeScreen: {role?: Role};
  ProfileScreen: undefined;
  CreateNewJobSection: undefined;

  // add other routes as needed
};
