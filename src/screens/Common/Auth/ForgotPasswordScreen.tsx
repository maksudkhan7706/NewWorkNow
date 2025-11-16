import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';

import AuthWrapper from '@/components/wrapper/AuthWrapper';
import Loading from '@/components/ui/Loading';
import Typography from '@/components/ui/Typography';

import {forgotPasswordSchema} from '@/utils/validations/formValidation/userAuth';
import {RootStackParamList} from '@/utils/intefaces';

import {useForgotPasswordMutation} from '@/services/user.Service';
import CustomTextInput from '@/components/ui/CustomTextInput';
import {Role} from '@/types/app';
import {showSuccessToast, showErrorToast} from '@/utils/toast';

const {width, height} = Dimensions.get('window');

type RouteParams = {
  role?: Role;
};

const ForgotPasswordScreen = () => {
  const [verifyForgotMutation, {isLoading}] = useForgotPasswordMutation();

  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute();
  const {role = Role.GigSeeker} = route.params as RouteParams;

  const {
    control,
    handleSubmit,
    getValues,
    formState: {errors},
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {email: ''},
  });

  const onSubmit = async () => {
    try {
      const emailValue = getValues('email');
      const payload = {email: emailValue};
      console.log('Forgot Password Payload:', payload);
      const response = await verifyForgotMutation(payload).unwrap();
      console.log('Forgot Password Response:', response);
      if (response.success) {
        showSuccessToast('Verification Email Sent', 'Please check your email for password reset instructions.');
        setTimeout(() => {
          navigation.navigate('LoginScreen', {role: role});
        }, 2000);
      }
    } catch (err: any) {
      console.error('Error during Forgot Password:', err);
      if (err.status === 404) {
        showErrorToast('Verification Failed', 'Email not found. Please check your email and try again.');
      } else {
        showErrorToast('Failed to send verification email', err);
      }
    }
  };

  return (
    <View style={{flex: 1}}>
      <AuthWrapper>
        <Typography style={styles.title}>
          Forgot Password for
          {role === Role.GigSeeker ? ' Gig seeker' : ' Gig Lister'}
        </Typography>
        <Typography style={styles.emailLabelText}>
          Enter your email to send reset password email
        </Typography>
        <Controller
          control={control}
          name="email"
          render={({field: {onChange, value}}) => (
            <CustomTextInput
              placeholder="Email"
              keyboardType="email-address"
              onChangeText={onChange}
              value={value}
              error={errors.email?.message ?? ''}
            />
          )}
        />

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}>
          <Typography style={styles.submitButtonText}>Submit</Typography>
        </TouchableOpacity>
      </AuthWrapper>

      {isLoading && (
        <View
          style={[StyleSheet.absoluteFillObject, styles.loadingOverlay]}
          pointerEvents="none">
          <Loading />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: width * 0.085,
    fontWeight: 'bold',
    textAlign: 'left',
    color: '#15443F',
    marginVertical: height * 0.11,
    marginBottom: height * 0.05,
  },
  emailLabelText: {
    fontSize: 14,
    color: '#15443F',
    fontWeight: '500',
    marginBottom: height * 0.01,
    paddingStart: width * 0.01,
  },
  loadingOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  submitButton: {
    backgroundColor: '#FFB300',
    height: 48,
    borderRadius: width * 0.02,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: height * 0.02,
  },
  submitButtonText: {
    color: 'black',
    fontSize: width * 0.045,
  },
  label: {
    marginBottom: 30,
    fontSize: 16,
    color: '#4A4A4A',
  },
});

export default ForgotPasswordScreen;
0;
