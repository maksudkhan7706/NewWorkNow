import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Text,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  NavigationProp,
} from '@react-navigation/native';

import CustomTextInput from '@/components/ui/CustomTextInput';
import AuthWrapper from '@/components/wrapper/AuthWrapper';
import SocialsLogin from '@/components/Socials';
import Loading from '@/components/ui/Loading';
import Typography from '@/components/ui/Typography';

import {
  useLoginMutation,
  useLoginWithOtpMutation,
} from '@/services/user.Service';
import {
  loginSchema,
  UserLoginCredentials,
} from '@/utils/validations/formValidation/userAuth';
import { RootStackParamList } from '@/utils/intefaces';
import { useDispatch } from 'react-redux';
import { userLogin } from '@/store/slices/user.slice';
import { Role } from '@/types/app';

const { width, height } = Dimensions.get('window');

type LoginScreenRouteParams = {
  role?: Role;
};

const LoginScreen = () => {
  const dispatch = useDispatch();
  const [login, { isLoading: isLoginLoading }] = useLoginMutation();
  const [loginWithOtp, { isLoading: isOtpLoading }] = useLoginWithOtpMutation();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute();
  const [passwordVisible, setPasswordVisible] = useState(true);

  const role =
    (route as { params?: LoginScreenRouteParams }).params?.role || Role.GigSeeker;

  const {
    control,
    getValues,
    setError,
    handleSubmit,
    formState: { errors },
  } = useForm<UserLoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const isLogin = useMemo(
    () => isLoginLoading || isOtpLoading,
    [isLoginLoading, isOtpLoading],
  );

  const onSubmit = useCallback(
    async (userData: UserLoginCredentials) => {
      console.log('login userData =========>>>>>>', userData);
      try {
        const response = await login({
          body: {
            ...userData,
            role: role,
          },
        }).unwrap();
        console.log('login response =========>>>>>>', response);
        if (response.success) {
          dispatch(userLogin(response.data));
          navigation.navigate('OnboardingFlow');
        } else {
          setError('email', {
            type: 'manual',
            message: response.message || 'Invalid credentials',
          });
        }
      } catch (error: any) {
        console.log('error =========>>>>>', error);
        if (error?.status) {
          setError('email', {
            type: 'manual',
            message: error?.data?.message || 'Invalid credentials',
          });
        }
      }
    },
    [dispatch, login, navigation, role, setError],
  );

  const otpVerification = useCallback(async () => {
    const email = getValues('email');
    if (!email) {
      setError('email', {
        type: 'manual',
        message: 'Valid email is required',
      });
      return;
    }
    try {
      const response = await loginWithOtp({ email }).unwrap();
      if (response.success) {
        navigation.navigate('OtpScreen', { email });
      } else {
        setError('email', {
          type: 'manual',
          message: response.message || 'Failed to send OTP',
        });
      }
    } catch (error: any) {
      setError('email', {
        type: 'manual',
        message: error?.data?.message || 'Failed to send OTP',
      });
    }
  }, [getValues, loginWithOtp, navigation, setError]);

  const navigateToForgotPassword = useCallback(() => {
    navigation.navigate('ForgotPasswordScreen', { role });
  }, [navigation, role]);

  return (
    <View style={{ flex: 1 }}>
      <AuthWrapper>
        <Typography style={styles.title}>
          Sign in to your{'\n'}Account as{' '}
          {role === Role.GigSeeker ? 'Gig seeker' : 'Gig Lister'}
        </Typography>
        <Typography style={styles.subtitle}>
          Enter your email and password to log in
        </Typography>
        <View style={styles.loginOptions}>
          <Typography style={styles.loginOptionsText}>
            Enter your details
          </Typography>
          <TouchableOpacity
            onPress={() => navigation.navigate('LoginWithPhone')}>
            <Typography style={styles.phoneLink}>
              Continue with Phone
            </Typography>
          </TouchableOpacity>
        </View>
        <View style={styles.formContainer}>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <CustomTextInput
                placeholder="Email or username"
                keyboardType="email-address"
                onChangeText={onChange}
                value={value}
                error={errors.email?.message ?? ''}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <CustomTextInput
                style={styles.input}
                placeholder="*******"
                onChangeText={onChange}
                value={value}
                secureTextEntry={passwordVisible}
                error={errors.password?.message ?? ''}
                rightIcon={
                  <TouchableOpacity onPress={() => setPasswordVisible(v => !v)}>
                    <Ionicons
                      name={passwordVisible ? 'eye-off' : 'eye'}
                      size={20}
                      color="#000"
                    />
                  </TouchableOpacity>
                }
              />
            )}
          />
        </View>
        <View style={styles.linksContainer}>
          <TouchableOpacity onPress={navigateToForgotPassword}>
            <Typography style={styles.linkText}>Forgot Password?</Typography>
          </TouchableOpacity>
          <TouchableOpacity onPress={otpVerification}>
            <Typography style={styles.phoneLink}>Login with OTP</Typography>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleSubmit(onSubmit)}>
          <Text style={styles.loginButtonText}>Log In</Text>
        </TouchableOpacity>
        <SocialsLogin role={role} />
      </AuthWrapper>
      {isLogin && (
        <View style={styles.loadingOverlay}>
          <Loading />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  loginOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.01,
    paddingHorizontal: '2%',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  title: {
    fontSize: width * 0.075,
    fontWeight: 'bold',
    textAlign: 'left',
    marginBottom: height * 0.01,
    color: '#15443F',
    marginVertical: height * 0.11,
  },
  subtitle: {
    fontSize: width * 0.04,
    textAlign: 'left',
    marginBottom: height * 0.05,
    color: '#6C7278',
    fontWeight: '500',
  },
  loginOptionsText: {
    fontSize: 14,
    color: '#15443F',
    fontWeight: '500',
  },
  phoneLink: {
    color: '#15443F',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  formContainer: {
    rowGap: 20,
    marginBottom: height * 0.01,
  },
  input: {
    flex: 1,
    height: height * 0.065,
    color: '#000',
  },
  linksContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: height * 0.03,
  },
  linkText: {
    color: '#2C6BE9',
    fontSize: 15,
    fontWeight: '600',
  },
  loginButton: {
    backgroundColor: '#FFB300',
    height: 48,
    borderRadius: width * 0.02,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.01,
    marginTop: 5,
  },
  loginButtonText: {
    color: 'black',
    fontSize: width * 0.045,
  },
});

export default LoginScreen;
