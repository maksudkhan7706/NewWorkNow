import React, {useState} from 'react';
import {View, TouchableOpacity, StyleSheet, Dimensions} from 'react-native';
import {useForm, Controller, SubmitHandler} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {CountryPicker} from 'react-native-country-codes-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import CustomTextInput from '@/components/ui/CustomTextInput';
import AuthWrapper from '@/components/wrapper/AuthWrapper';
import SocialsLogin from '@/components/Socials';
import Loading from '@/components/ui/Loading';
import Typography from '@/components/ui/Typography';

import {useRegisterUserMutation} from '@/services/user.Service';

import {
  registerSchema,
  UserRegisterCredentials,
} from '@/utils/validations/formValidation/userAuth';
import {RootStackParamList} from '@/utils/intefaces';

import {Role} from '@/types/app';
const {width, height} = Dimensions.get('window');

type RegisterScreenRouteParams = {
  role?: Role;
};
const SignupScreen = () => {
  const [registerUser, {data, isSuccess, isError, isLoading, error}] =
    useRegisterUserMutation();

  const [countryCode, setCountryCode] = useState<string>('+91');
  const [errorText, setErrorText] = useState<string>('');

  const [passwordVisible, setPasswordVisible] = useState<boolean>(true);
  const [countryPickerVisible, setCountryPickerVisible] =
    useState<boolean>(false);
  const route = useRoute();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const role =
    (route as {params?: RegisterScreenRouteParams}).params?.role ||
    Role.GigSeeker;
  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<UserRegisterCredentials>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      company_name: '',
      email: '',
      phone_number: '',
      password: '',
      role: role,
    },
  });

  const onSubmit: SubmitHandler<UserRegisterCredentials> = async (
    userData: UserRegisterCredentials,
  ) => {
    try {
      userData.role = role === Role.GigSeeker ? Role.GigSeeker : userData.role;
      userData.phone_number = countryCode + userData.phone_number;
      const response = await registerUser({body: userData}).unwrap();
      if (response.success) {
        navigation.navigate('HomeScreen', {role: role});
      }
      console.log('Login Successful:', response);
    } catch (error: any) {
      console.log(error);
      if (error?.status === 400) {
        const errorDetails = error?.data?.message;
        console.error('Error 400:', errorDetails);
      } else {
        console.error('Login Error:', error);
        setErrorText(error?.data?.message || 'Registration failed. Please try again.');
      }
    }
  };

  console.log('errorText============>>>>',errorText);
  

  return (
    <View style={{flex: 1}}>
      <AuthWrapper>
        {/* Email Input */}
        <Typography style={styles.title}>
          Register as
          {role === Role.GigSeeker ? ' Gig seeker' : ' Gig Lister'}
        </Typography>

        <Typography style={styles.subtitle}>
          Create an account to continue!
        </Typography>
        <View style={styles.formContainer}>
          <Controller
            control={control}
            name="first_name"
            render={({field: {onChange, value}}) => (
              <CustomTextInput
                placeholder="First Name"
                keyboardType="default"
                onChangeText={value => onChange(value)}
                value={value}
                error={errors.first_name?.message ?? ''}
              />
            )}
          />
          <Controller
            control={control}
            name="last_name"
            render={({field: {onChange, value}}) => (
              <CustomTextInput
                placeholder="Last Name"
                keyboardType="default"
                onChangeText={value => onChange(value)}
                value={value}
                error={errors.last_name?.message ?? ''}
              />
            )}
          />
          <Controller
            control={control}
            render={({field: {onChange, value}}) => (
              <CustomTextInput
                placeholder="Company Name"
                keyboardType="default"
                onChangeText={value => onChange(value)}
                value={value}
                error={errors.company_name?.message ?? ''}
              />
            )}
            name="company_name"
          />
          <Controller
            control={control}
            name="email"
            render={({field: {onChange, value}}) => (
              <CustomTextInput
                placeholder="Work Email"
                keyboardType="email-address"
                onChangeText={value => onChange(value)}
                value={value}
                error={errors.email?.message ?? ''}
              />
            )}
          />
          <Controller
            control={control}
            name="phone_number"
            render={({field: {onChange, value}}) => (
              <CustomTextInput
                placeholder="Phone Number"
                keyboardType="phone-pad"
                onChangeText={onChange}
                value={value}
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
          <Controller
            control={control}
            name="password"
            render={({field: {onChange, value}}) => (
              <CustomTextInput
                style={styles.input}
                placeholder="*******"
                onChangeText={onChange}
                value={value}
                error={errors.password?.message ?? ''}
                secureTextEntry={passwordVisible}
                rightIcon={
                  <TouchableOpacity
                    onPress={() => setPasswordVisible(!passwordVisible)}>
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
        {errorText !== '' && <Typography style={{fontSize: 14, color: 'red',textAlign:'center', marginVertical: 10}}>{errorText}</Typography>}
        {/* Log In Button */}
        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleSubmit(onSubmit)}>
          <Typography style={styles.loginButtonText}>Register</Typography>
        </TouchableOpacity>
        <SocialsLogin role={role} page={'register'} />
      </AuthWrapper>
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <Loading />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  countryCode: {
    fontSize: 16,
    color: '#555555',
    marginRight: 8,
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffffff',
    backgroundColor: '#ffffff',
    borderRadius: width * 0.02,
    paddingHorizontal: '5%',
    height: 50,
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
  iconContainer: {
    paddingHorizontal: '3%',
  },
  linksContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: height * 0.03,
  },
  linkText: {
    color: '#5184EB',
    fontSize: width * 0.04,
  },
  loginButton: {
    backgroundColor: '#FFB300',
    borderRadius: width * 0.02,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.01,
    height: 48,
    marginTop: 10,
  },
  loginButtonText: {
    color: 'black',
    fontSize: width * 0.045,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
    marginBottom: height * 0.025,
    height: 50,
  },
  countryCodeContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingRight: 4,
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
    height: 50,
  },
  errorsFiled: {
    color: 'red',
    marginTop: 5,
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'right',
    marginBottom: 15,
    // paddingVertical: 10
  },
});

export default SignupScreen;
