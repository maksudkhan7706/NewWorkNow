import AntDesign from 'react-native-vector-icons/AntDesign';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Image,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  ImageBackground,
} from 'react-native';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Typography from '@/components/ui/Typography';
import BlurContainer from '@/components/BlurContainer';

const { width } = Dimensions.get('window');

type AuthStackParamList = {
  LoginScreen: { purpose: string };
  LoginWithPhone: undefined;
};

const HomeScreen = () => {
  const navigation = useNavigation<
    NativeStackNavigationProp<AuthStackParamList>
  >();

  return (
    <BlurContainer>
      <View style={styles.centeredContent}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <Image
            resizeMode="contain"
            source={require('@/assets/images/workNowImg.png')}
            style={styles.workNowImage}
          />
        </View>
        <Typography fontSize={26} style={{ marginBottom: 20 }}>
          Are You?
        </Typography>
        {/* Gig Listers Button */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => {
            navigation.navigate('LoginScreen', { purpose: 'JobLister' });
          }}
        >
          <Image
            source={require('@/assets/images/hiringImage.png')}
            style={styles.image}
          />
          <View style={styles._CardContainer}>
            <Typography fontSize={18}>Gig Listers</Typography>
            <AntDesign name="right" size={width * 0.06} color="#15443F" />
          </View>
        </TouchableOpacity>

        {/* Gig Seekers Button */}
        <TouchableOpacity
          style={styles.card}
          onPress={() => {
            navigation.navigate('LoginScreen', { purpose: 'JobSeekers' });
          }}
        >
          <Image
            source={require('@/assets/images/gigSeekerImage.png')}
            style={styles.image}
          />
          <View style={styles._CardContainer}>
            <Typography fontSize={18}>Gig Seekers</Typography>
            <AntDesign name="right" size={width * 0.06} color="#15443F" />
          </View>
        </TouchableOpacity>
      </View>
    </BlurContainer>
  );
};

const styles = StyleSheet.create({
  centeredContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: 30,
    alignItems: 'center',
  },
  card: {
    width: '80%',
    height: width * 0.6,
    borderRadius: 20,
    backgroundColor: '#f9a825',
    marginBottom: 20,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  image: {
    width: '100%',
    height: '70%',
    resizeMode: 'contain',
  },
  cardText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#15443F',
  },
  workNowImage: {
    height: 100,
    width: 250,
  },
  _CardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 10,
  },
});

export default HomeScreen;
