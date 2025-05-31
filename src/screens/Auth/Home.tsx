import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  StatusBar,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
const {width} = Dimensions.get('window');
import AntDesign from 'react-native-vector-icons/AntDesign';
import Typographic from '../../../components/ui/Typographic';

type AuthStackParamList = {
  LoginScreen: {purpose: string};
  LoginWithPhone: undefined;
};

const HomeScreen = () => {
  const navigation = useNavigation<
    NativeStackNavigationProp<AuthStackParamList>
  >();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={'#FCA921'} barStyle={'dark-content'} />
      <ScrollView contentContainerStyle={styles.scrollContentContainer}>
        <View style={styles.centeredContent}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Image
              resizeMode="contain"
              source={require('../../../assets/images/workNowImg.png')}
              style={styles.workNowImage}
            />
          </View>
          <Typographic fontSize={26} style={{marginBottom: 20}}>
            Are You?
          </Typographic>
          {/* Gig Listers Button */}
          <TouchableOpacity
            style={styles.card}
            onPress={() => {
              navigation.navigate('LoginScreen', {purpose: 'JobLister'});
            }}
          >
            <Image
              source={require('../../../assets/images/hiringImage.png')}
              style={styles.image}
            />
            <View style={styles._CardContainer}>
              <Typographic fontSize={18}>Gig Listers</Typographic>
              <AntDesign name="right" size={width * 0.06} color="#15443F" />
            </View>
          </TouchableOpacity>

          {/* Gig Seekers Button */}
          <TouchableOpacity
            style={styles.card}
            onPress={() => {
              navigation.navigate('LoginScreen', {purpose: 'JobSeekers'});
            }}
          >
            <Image
              source={require('../../../assets/images/gigSeekerImage.png')}
              style={styles.image}
            />
            <View style={styles._CardContainer}>
              <Typographic fontSize={18}>Gig Seekers</Typographic>
              <AntDesign name="right" size={width * 0.06} color="#15443F" />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContentContainer: {
    flexGrow: 1,
  },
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
