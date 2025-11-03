// components/DrawerHeaderWrapper.tsx
import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import {DrawerActions, useNavigation} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '../ui/Typography';
import {ScrollView} from 'react-native-gesture-handler';
import {StatusBar} from 'react-native';

interface DrawerHeaderWrapperProps {
  children: React.ReactNode;
  headerTitle?: string;
}

export default function DrawerHeaderWrapper({
  children,
  headerTitle = 'Header Title',
}: DrawerHeaderWrapperProps) {
  const navigation: any = useNavigation();
  const {width} = Dimensions.get('window');

  return (
    <SafeAreaView style={{flex: 1}}>
      <StatusBar backgroundColor={'#fff'} barStyle={'dark-content'} />
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <TouchableOpacity
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <Feather name="menu" size={width * 0.07} color="#333333" />
          </TouchableOpacity>
          <Typography
            style={{
              fontSize: 20,
              fontWeight: '700',
              marginLeft: 20,
            }}>
            {headerTitle}
          </Typography>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('ProfileScreen')}>
          <Image
            source={require('@/assets/images/userAvatar.png')}
            style={{width: 35, height: 35, borderRadius: 100}}
          />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContentContainer} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 100,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 4,
    paddingTop: 50,
  },
  headerIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollContentContainer: {
    flexGrow: 1,
    backgroundColor: '#fff',
    padding: 10,
  },
});
