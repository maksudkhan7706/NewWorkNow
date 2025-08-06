// components/SeekerHeaderWrapper.tsx
import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Typography from '../ui/Typography';
import {ScrollView} from 'react-native-gesture-handler';
import {StatusBar} from 'react-native';

interface SeekerHeaderWrapperProps {
  children: React.ReactNode;
  headerTitle?: string;
}

export default function SeekerHeaderWrapper({
  children,
  headerTitle = '',
}: SeekerHeaderWrapperProps) {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={{flex: 1}}>
      <StatusBar backgroundColor={'#fff'} barStyle={'dark-content'} />
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Typography
            style={{
              fontSize: 20,
              fontWeight: '700',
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
      <ScrollView contentContainerStyle={styles.scrollContentContainer}>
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
