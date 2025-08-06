import {useNavigation} from '@react-navigation/native';
import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Dimensions,
  Text,
  Image,
  ViewStyle,
} from 'react-native';
import GoogleSignInButton from '@/components/auth/GoogleLogin';
import Typography from '@/components/ui/Typography';
import {Role} from '@/types/app';
const {width, height} = Dimensions.get('window');

type SocialProps = {
  role: Role;
  page?: string;
  noAccounctStyle?: ViewStyle;
};

const SocialsLogin = ({role, page, noAccounctStyle}: SocialProps) => {
  const navigation = useNavigation<any>();

  return (
    <View>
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
      <View style={[styles.signUpContainer, noAccounctStyle]}>
        <Text style={styles.signUpText}>
          {page === 'register'
            ? 'Already have an account? '
            : 'Don’t have an account? '}
        </Text>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate(
              page === 'register' ? 'LoginScreen' : 'SignupScreen',
              {role},
            )
          }>
          <Text style={styles.signUpLink}>
            {page === 'register' ? ' Sign in' : ' Sign up'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
  socialButtonText: {
    marginLeft: width * 0.03,
    fontWeight: '600',
    fontSize: width * 0.04,
    textAlign: 'center',
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: height * 0.09,
    textAlign: 'center',
  },
  signUpText: {
    color: '#5E6C84',
    fontSize: width * 0.04,
  },
  signUpLink: {
    color: '#5184EB',
    fontWeight: 'bold',
    fontSize: width * 0.04,
  },
  socialImage: {
    height: width * 0.05,
    width: width * 0.05,
  },
});

export default SocialsLogin;
