// components/SeekerHeaderWrapper.tsx
import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import Typography from '../ui/Typography';
import { ScrollView } from 'react-native-gesture-handler';
import { StatusBar } from 'react-native';

interface SeekerHeaderWrapperProps {
  children: React.ReactNode;
  headerTitle?: string;
  // Left icon
  leftIconSource?: any;
  onLeftIconPress?: () => void;
  // Right side
  showNotification?: boolean;
  rightIconSource?: any;
  onRightIconPress?: () => void;
}

export default function SeekerHeaderWrapper({
  children,
  headerTitle = 'Header Title',
  // left
  leftIconSource,
  onLeftIconPress,
  // right
  showNotification = true,
  rightIconSource = require('@/assets/images/userAvatar.png'),
  onRightIconPress,
}: SeekerHeaderWrapperProps) {
  const navigation: any = useNavigation();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor={'#fff'} barStyle={'dark-content'} />
      <View style={styles.header}>
        {/* Left side → Icon/Image + Title */}
        <View style={styles.headerIcon}>
          <View
          // onPress={
          //   onLeftIconPress ||
          //   (() => navigation.dispatch(DrawerActions.openDrawer()))
          // }
          >
            <Image
              source={leftIconSource}
              style={styles.leftIconImage}
            />
          </View>
          <Typography style={styles.headerTitle}>
            {headerTitle}
          </Typography>
        </View>

        {/* Right side */}
        <View style={styles.rightIconsContainer}>
          {showNotification && (
            <TouchableOpacity
              onPress={() => navigation.navigate('NotificationScreen')}
              style={styles.notificationTouchable}>
              <Image
                source={require('@/assets/images/bellIcon.png')}
                style={styles.bellIconImage}
              />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={
              onRightIconPress || (() => navigation.navigate('ProfileScreen'))
            }>
            <Image
              source={rightIconSource}
              style={styles.rightIconImage}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContentContainer}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    height: 100,
    paddingHorizontal: 15,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 4,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB'
  },
  headerIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftIconImage: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 20,
  },
  rightIconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationTouchable: {
    marginRight: 20,
  },
  bellIconImage: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  rightIconImage: {
    width: 25,
    height: 25,
    borderRadius: 100,
  },
  scrollContentContainer: {
    flexGrow: 1,
    backgroundColor: '#fff',
    padding: 10,
  },
});
