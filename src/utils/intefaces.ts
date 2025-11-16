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
  UpdateProfile: undefined;
  CreateNewJobSection: undefined;
  JobDetails: {jobId: string};
  ApplicationDetails: {applicationId: string};
  ShiftDetails: {shiftId: string};
  SeekerDetails: {seekerId: string; applicationId?: string};
  UpdateJob: {jobId: string};
  SeekerJobDetails: {jobId: string};
  SavedSearches: undefined;
  CreateShift: {jobId?: string};
  UpdateShift: {shiftId: string};
  SeekerShiftDetails: {shiftId: string};
  Notifications: undefined;
  ReviewRating: {
    userId: string;
    userName?: string;
    userRole?: string;
    shiftId?: string;
    jobId?: string;
    applicationId?: string;
  };
  Payments: undefined;
  Tabs: {screen?: string; params?: any};
};
