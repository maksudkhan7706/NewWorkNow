import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import CustomTextInput from '../../../components/ui/CustomTextInput';
import {useForm, Controller} from 'react-hook-form';
const {width, height} = Dimensions.get('window');
import {zodResolver} from '@hookform/resolvers/zod';
import {
  loginSchema,
  UserLoginCredentials,
} from '../../../utils/validations/formValidation/userAuth';
import AuthWrapper from '../../../components/wrapper/AuthWrapper';
import {
  useLoginMutation,
  useLoginWithOtpMutation,
} from '../../../services/user.Service';
import SocialsLogin from '../../../components/Socials';
import Loading from '../../../components/ui/Loading';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Typographic from '../../../components/ui/Typographic';

const LoginScreen = () => {
  const [
    login,
    {isLoading: isLoginLoading, error: loginError},
  ] = useLoginMutation();
  const [
    loginWithOtp,
    {isLoading: isOtpLoading, error: otpError},
  ] = useLoginWithOtpMutation();
  const navigation = useNavigation();

  let isLogin = isLoginLoading || isOtpLoading;
  const {
    control,
    getValues,
    setError,
    handleSubmit,
    formState: {errors},
  } = useForm<UserLoginCredentials>({
    resolver: zodResolver(loginSchema),
  });

  const [passwordVisible, setPasswordVisible] = useState(false);
  const route = useRoute();
  const purpose = route.params?.purpose || 'JobSeekers';

  const onSubmit = async (userData: UserLoginCredentials) => {
    try {
      userData['phone_number'] = 1222222;
      const response = await login({body: userData}).unwrap();
      if (response.success) {
        router.push('/(onboarding)/UserOnboardingScreen');
      }
    } catch (error) {
      console.log(error);
      if (error?.status === 400) {
        const errorDetails = error?.data?.message;
        console.error('Error 400:', errorDetails);
      } else {
        console.error('Login Error:', error);
      }
    }
  };

  const otpVerification = async () => {
    let email = getValues('email');
    if (!email) {
      setError('email', {
        type: 'manual',
        message: 'Valid email is required',
      });
    } else {
      const response = await loginWithOtp({email}).unwrap();
      router.push({
        pathname: '/(auth)/OtpScreen',
        params: {email: email},
      });
    }
  };

  console.log('purpose ==============',purpose);
  
  return (
    <View style={{flex: 1}}>
      <AuthWrapper>
        {/* Email Input */}
        <Typographic style={styles.title}>
          Sign in to your Account as{' '}
          {purpose === 'JobSeekers' ? 'Gig seeker' : 'Gig Lister'}
        </Typographic>

        <Typographic style={styles.subtitle}>
          Enter your email and password to log in
        </Typographic>
        <View style={styles.loginOptions}>
          <Typographic style={styles.loginOptionsText}>Enter your details</Typographic>
          <TouchableOpacity
            onPress={() => navigation.navigate('LoginWithPhone')}
          >
            <Typographic style={styles.phoneLink}>Continue with Phone</Typographic>
          </TouchableOpacity>
        </View>
        <Controller
          control={control}
          render={({field: {onChange, value}}) => (
            <CustomTextInput
              placeholder="Email or username"
              keyboardType="email-address"
              onChangeText={onChange}
              value={value}
              error={!!errors.email}
            />
          )}
          name="email"
          rules={{required: true}}
        />
        <Controller
          control={control}
          render={({field: {onChange, value}}) => (
            <View
              style={[
                styles.inputContainer,
                errors.password
                  ? {borderWidth: 1, borderColor: 'red'}
                  : {borderWidth: 1, borderColor: '#ffffff'},
              ]}
            >
              <TextInput
                style={styles.input}
                placeholder="*******"
                onChangeText={onChange}
                value={value}
                secureTextEntry={!passwordVisible}
              />
              <TouchableOpacity
                style={styles.iconContainer}
                onPress={() => setPasswordVisible(!passwordVisible)}
              >
                <Ionicons
                  name={passwordVisible ? 'eye-off' : 'eye'}
                  size={width * 0.06}
                  color="gray"
                />
              </TouchableOpacity>
            </View>
          )}
          name="password"
          rules={{required: true}}
        />
        {errors.password && (
          <Typographic fontSize={14} style={{color: 'red'}}>
            Password is required and should be greater than 6 characters
          </Typographic>
        )}
        {loginError && <Text style={{color: 'red'}}>Wrong password</Text>}
        {/* Forgot Password and OTP */}
        <View style={styles.linksContainer}>
          <TouchableOpacity>
            <Typographic style={styles.linkText}>Forgot Password?</Typographic>
          </TouchableOpacity>
          <TouchableOpacity>
            <Typographic style={styles.phoneLink} onPress={otpVerification}>
              Continue with OTP
            </Typographic>
          </TouchableOpacity>
        </View>
        {/* Log In Button */}
        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleSubmit(onSubmit)}
        >
          <Text style={styles.loginButtonText}>Log In</Text>
        </TouchableOpacity>
        <SocialsLogin purpose={purpose} />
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
    marginBottom: height * 0.025,
    paddingHorizontal: '2%',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // semi-transparent black
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1, // Ensure it stays on top
  },
  title: {
    fontSize: width * 0.085,
    fontWeight: 'bold',
    textAlign: 'left',
    marginBottom: height * 0.005,
    color: '#15443F',
    paddingHorizontal: '2%',
    marginVertical: height * 0.11,
  },
  subtitle: {
    fontSize: width * 0.04,
    textAlign: 'left',
    marginBottom: height * 0.05,
    color: '#6C7278',
    paddingHorizontal: '2%',
    fontWeight:'500'
  },
  loginOptionsText: {
    fontSize: width * 0.04,
    color: '#15443F',
    fontWeight:'500'
  },
  phoneLink: {
    color: '#15443F',
    fontWeight: 'bold',
    fontSize: width * 0.04,
    textDecorationLine: 'underline',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffffff',
    backgroundColor: '#ffffff',
    borderRadius: width * 0.02,
    paddingHorizontal: '5%',
    marginBottom: height * 0.025,
  },
  input: {
    flex: 1,
    height: height * 0.065,
  },
  iconContainer: {
    paddingHorizontal: '3%',
  },
  linksContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: height * 0.03,
  },
  linkText: {
    color: '#2C6BE9',
    fontSize: width * 0.04,
    fontWeight:'600'
  },
  loginButton: {
    backgroundColor: '#FFB300',
    paddingVertical: height * 0.02,
    borderRadius: width * 0.02,
    alignItems: 'center',
    marginBottom: height * 0.01,
  },
  loginButtonText: {
    color: 'black',
    fontSize: width * 0.045,
  },
});

export default LoginScreen;
