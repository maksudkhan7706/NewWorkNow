import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
} from 'react-native';

import {CountryPicker} from 'react-native-country-codes-picker';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';

import AuthWrapper from '@/components/wrapper/AuthWrapper';
import Loading from '@/components/ui/Loading';
import GoogleSignInButton from '@/components/auth/GoogleLogin';
import Typography from '@/components/ui/Typography';
import CustomTextInput from '@/components/ui/CustomTextInput';

import {
  loginWithPhoneSchema,
  UserLoginWithPhoneCredentials,
} from '@/utils/validations/formValidation/userAuth';

import {useLoginMutation} from '@/services/user.Service';
import {Role} from '@/types/app';

const {width, height} = Dimensions.get('window');

const LoginWithPhone = () => {
  const [login, {data, isSuccess, isError, isLoading, error}] =
    useLoginMutation();
  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<UserLoginWithPhoneCredentials>({
    resolver: zodResolver(loginWithPhoneSchema),
    defaultValues: {
      phone_number: '',
    },
  });

  const [countryPickerVisible, setCountryPickerVisible] =
    useState<boolean>(false);
  const [countryCode, setCountryCode] = useState<string>('+91');

  type LoginWithPhoneRouteParams = {
    role?: Role;
  };

  const route =
    useRoute<RouteProp<Record<string, LoginWithPhoneRouteParams>, string>>();
  const navigation = useNavigation<any>();

  const role =
    (route.params as LoginWithPhoneRouteParams)?.role || Role.GigSeeker;

  const onSubmit = async (userData: UserLoginWithPhoneCredentials) => {
    try {
      console.log('Login Successful:', userData);
    } catch (error: any) {
      if (error?.status === 400) {
        const errorDetails = error?.data?.message;
        console.error('Error 400:', errorDetails);
      } else {
        console.error('Login Error:', error);
      }
    }
  };

  return isLoading ? (
    <div>
      <Loading />
    </div>
  ) : (
    <AuthWrapper>
      <Typography style={styles.title}>
        Sign in to your Account as
        {role === Role.GigSeeker ? 'Gig seeker' : 'Gig Lister'}
      </Typography>

      <Typography style={styles.subtitle}>
        Enter your phone and verify OTP to login
      </Typography>

      <View style={styles.loginOptions}>
        <Typography style={styles.loginOptionsText}>
          Enter your details
        </Typography>
        <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
          <Typography style={styles.phoneLink}>Continue with Email</Typography>
        </TouchableOpacity>
      </View>

      <Controller
        control={control}
        name="phone_number"
        render={({field: {onChange, value}}) => (
          <CustomTextInput
            style={styles.phoneNumberInput}
            placeholder="Enter Phone Number"
            keyboardType="phone-pad"
            onChangeText={onChange}
            error={errors.phone_number?.message ?? ''}
            leftIcon={
              <>
                <TouchableOpacity
                  onPress={() => setCountryPickerVisible(true)}
                  style={styles.countryCodeContainer}>
                  <Typography style={styles.countryCodeText}>
                    {countryCode}
                  </Typography>
                </TouchableOpacity>

                <CountryPicker
                  show={countryPickerVisible}
                  lang="en"
                  inputPlaceholder="Choose your country"
                  inputPlaceholderTextColor={'#ABAAAA'}
                  initialState={'+91'}
                  style={{
                    modal: {
                      height: 500,
                    },
                  }}
                  pickerButtonOnPress={country => {
                    setCountryCode(country.dial_code);
                    setCountryPickerVisible(false);
                  }}
                  onBackdropPress={() => setCountryPickerVisible(false)}
                />
              </>
            }
          />
        )}
      />

      {/* Log In Button */}
      <TouchableOpacity
        style={styles.loginButton}
        onPress={handleSubmit(onSubmit)}>
        <Typography style={styles.loginButtonText}>Send OTP</Typography>
      </TouchableOpacity>

      {/* Or Divider */}
      <View style={styles.orContainer}>
        <View style={styles.line} />
        <Text style={styles.orText}>Or</Text>
        <View style={styles.line} />
      </View>

      {/* Social Login Buttons */}
      <TouchableOpacity style={styles.socialButton}>
        <Image
          resizeMode="contain"
          source={require('@/assets/images/google.png')}
          style={styles.socialImage}
        />
        <GoogleSignInButton role={role} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.socialButton}>
        <Image
          resizeMode="contain"
          source={require('@/assets/images/facebook_icon.png')}
          style={styles.socialImage}
        />
        <Typography style={styles.socialButtonText}>
          Continue with Facebook
        </Typography>
      </TouchableOpacity>

      {/* Sign Up Link */}
      <View style={styles.signUpContainer}>
        <Typography style={styles.signUpText}>
          Don’t have an account?{' '}
        </Typography>
        <TouchableOpacity
          onPress={() => navigation.navigate('SignupScreen', {role})}>
          <Typography style={styles.signUpLink}> Sign Up</Typography>
        </TouchableOpacity>
      </View>
    </AuthWrapper>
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
  title: {
    fontSize: width * 0.085,
    fontWeight: 'bold',
    textAlign: 'left',
    marginBottom: height * 0.009,
    color: '#15443F',
    paddingHorizontal: '2%',
    marginVertical: height * 0.11,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'left',
    marginBottom: height * 0.05,
    color: '#6C7278F',
    paddingHorizontal: '2%',
    marginTop: 10,
  },
  loginOptionsText: {
    fontSize: 14,
    color: '#15443F',
    fontWeight: 500,
  },
  phoneLink: {
    color: '#15443F',
    fontSize: 14,
    textDecorationLine: 'underline',
  },

  loginButton: {
    backgroundColor: '#FFB300',
    height: 48,
    justifyContent: 'center',
    borderRadius: 10,
    alignItems: 'center',
    marginTop: height * 0.03,
  },
  loginButtonText: {
    color: 'black',
    fontSize: 17,
  },
  orContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: height * 0.02,
  },
  line: {
    flex: 1,
    height: 0.5,
    backgroundColor: '#C1C7D0',
  },
  orText: {
    marginHorizontal: width * 0.03,
    color: '#5E6C84',
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: width * 0.02,
    paddingVertical: height * 0.015,
    paddingHorizontal: '5%',
    marginBottom: height * 0.02,
    textAlign: 'center',
    backgroundColor: '#ffffff',
  },
  socialImage: {
    height: width * 0.05,
    width: width * 0.05,
  },
  socialButtonText: {
    marginLeft: width * 0.03,
    fontWeight: '600',
    fontSize: width * 0.04,
    textAlign: 'center',
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: height * 0.2,
    textAlign: 'center',
  },
  signUpText: {
    color: '#5E6C84',
    fontSize: width * 0.04,
    fontWeight: '400',
  },
  signUpLink: {
    color: '#5184EB',
    fontSize: width * 0.04,
  },
  phoneInputContainer: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#ffffff',
  },
  countryCodeContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0',
  },
  countryCodeText: {
    fontSize: 16,
    color: '#4F4F4F',
  },
  phoneNumberInput: {
    flex: 1,
    fontSize: 16,
    paddingLeft: 10,
    color: '#4F4F4F',
  },
});

export default LoginWithPhone;
