import React, {useEffect} from 'react';
import {StyleSheet, Alert, TouchableOpacity, Dimensions} from 'react-native';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';

import Typography from '@/components/ui/Typography';
import {useLoginWithGoogleMutation} from '@/services/user.Service';
import {Role} from '@/types/app';
import {userLogin} from '@/store/slices/user.slice';
import {useDispatch} from 'react-redux';
import {RootStackParamList} from '@/utils/intefaces';
import {NavigationProp, useNavigation} from '@react-navigation/native';

const {width} = Dimensions.get('window');

const GoogleSignInButton = ({role}: {role: Role}) => {
  const dispatch = useDispatch();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const [loginWithGoogle, {data, error, isLoading}] =
    useLoginWithGoogleMutation();

  useEffect(() => {
    GoogleSignin.configure({
      webClientId:
        '1027355571033-id8f1f9udmtfs625iphbiuscr5kd4iti.apps.googleusercontent.com', // client ID of type WEB for your server. Required to get the `idToken` on the user object, and for offline access.
      offlineAccess: true, // if you want to access Google API on behalf of the user FROM YOUR SERVER
      forceCodeForRefreshToken: false, // [Android] related to `serverAuthCode`, read the docs link below *.
      iosClientId:
        '868183199792-cu5s0j82bhnuh6vt1iljo7cjfdmjn9ff.apps.googleusercontent.com', // [iOS] if you want to specify the client ID of type iOS (otherwise, it is taken from GoogleService-Info.plist)
      profileImageSize: 120,
    });
  }, []);

  const signInWithGoogle = async () => {
    try {
      await GoogleSignin.signOut();
      await GoogleSignin.hasPlayServices(); // Ensure Google Play services are available
      const userInfo: any = await GoogleSignin.signIn();
      if (!userInfo.data.idToken) {
        Alert.alert('Login Failed', 'Missing ID Token.');
        return;
      }

      const response = await loginWithGoogle({
        code: userInfo?.data?.idToken,
        role: role,
      }).unwrap();

      if (response.success) {
        dispatch(userLogin(response.data));
        navigation.navigate('OnboardingFlow');
      } else {
        Alert.alert(
          'Login Failed',
          response.message || 'An error occurred during login.',
        );
      }
    } catch (error) {
      console.error(error);
      if (typeof error === 'object' && error !== null && 'code' in error) {
        const err = error as {code: string};
        if (err.code === statusCodes.SIGN_IN_CANCELLED) {
          Alert.alert('Cancelled', 'User cancelled the login process.');
        } else if (err.code === statusCodes.IN_PROGRESS) {
          Alert.alert('In Progress', 'Login is already in progress.');
        } else if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
          Alert.alert('Error', 'Google Play Services is not available.');
        } else {
          Alert.alert(
            'Error',
            'An unknown error occurred.' + JSON.stringify(err),
          );
        }
      } else {
        Alert.alert(
          'Login Failed',
          typeof error === 'object' && error !== null && 'message' in error
            ? (error as {message?: string}).message ||
                'An error occurred during login.'
            : 'An error occurred during login.',
        );
      }
    }
  };

  return (
    <TouchableOpacity style={styles.container} onPress={signInWithGoogle}>
      <Typography style={styles.buttonText}>Continue with Google</Typography>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    marginLeft: width * 0.03,
    fontWeight: '600',
    fontSize: width * 0.04,
    textAlign: 'center',
  },
});

export default GoogleSignInButton;
