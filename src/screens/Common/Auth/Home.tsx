import React from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';

import Typography from '@/components/ui/Typography';
import BlurContainer from '@/components/BlurContainer';
import {Role} from '@/types/app';

const {width} = Dimensions.get('window');

type AuthStackParamList = {
  LoginScreen: {role: Role};
  LoginWithPhone: undefined;
};

const CARD_DATA = [
  {
    label: 'Gig Listers',
    image: require('@/assets/images/hiringImage.png'),
    role: Role.GigLister,
  },
  {
    label: 'Gig Seekers',
    image: require('@/assets/images/gigSeekerImage.png'),
    role: Role.GigSeeker,
  },
];

const HomeScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  return (
    <BlurContainer>
      <View style={styles.centeredContent}>
        <View style={styles.logoContainer}>
          <Image
            resizeMode="contain"
            source={require('@/assets/images/workNowImg.png')}
            style={styles.workNowImage}
          />
        </View>
        <Typography fontSize={26} style={styles.title}>
          Are You?
        </Typography>
        {CARD_DATA.map(({label, image, role}) => (
          <TouchableOpacity
            key={role}
            style={styles.card}
            onPress={() => navigation.navigate('LoginScreen', {role})}
            activeOpacity={0.8}>
            <Image source={image} style={styles.image} />
            <View style={styles.cardContainer}>
              <Typography fontSize={18}>{label}</Typography>
              <AntDesign name="right" size={width * 0.06} color="#15443F" />
            </View>
          </TouchableOpacity>
        ))}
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
  title: {
    marginBottom: 20,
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
  workNowImage: {
    height: 100,
    width: 250,
  },
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 10,
  },
});

export default HomeScreen;
