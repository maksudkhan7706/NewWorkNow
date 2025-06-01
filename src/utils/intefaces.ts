export type RootStackParamList = {
    OnboardingFlow: undefined;
    OtpScreen: { email: string, purpose?: string };
    LoginWithPhone: undefined;
    LoginScreen: { purpose: string };
    UserOnboardingScreen: undefined
    ForgotPasswordScreen: { purpose?: string };
    HomeScreen: { purpose?: string };
    // add other routes as needed
};