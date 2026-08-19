// components/DrawerHeaderWrapper.tsx
import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  StatusBar,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {DrawerActions, useNavigation} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '../ui/Typography';
import {ScrollView} from 'react-native-gesture-handler';

interface DrawerHeaderWrapperProps {
  children: React.ReactNode;
  headerTitle?: string;
  leftIcon?: string; // Feather icon name
  showBackButton?: boolean;
  showProfileIcon?: boolean; // Show/hide profile icon on right side
  refreshControl?: React.ReactElement;
  onBackPress?: () => void;
  // Disable ScrollView wrapper (for screens that handle their own scrolling)
  disableScrollView?: boolean;
}

export default function DrawerHeaderWrapper({
  children,
  headerTitle = 'Header Title',
  leftIcon,
  showBackButton = false,
  showProfileIcon = true,
  refreshControl,
  onBackPress,
  disableScrollView = false,
}: DrawerHeaderWrapperProps) {
  const navigation: any = useNavigation();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar backgroundColor={'#fff'} barStyle={'dark-content'} />
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {showBackButton ? (
            <TouchableOpacity
              onPress={handleBackPress}
              style={styles.backButton}
              activeOpacity={0.7}>
              <Feather name="arrow-left" size={22} color="#111827" />
            </TouchableOpacity>
          ) : (
            <>
              {leftIcon ? (
                <TouchableOpacity
                  onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                  style={styles.leftIconContainer}
                  activeOpacity={0.7}>
                  <Feather name={leftIcon as any} size={20} color="#FCA311" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
                  style={styles.menuButton}
                  activeOpacity={0.7}>
                  <Feather name="menu" size={22} color="#111827" />
                </TouchableOpacity>
              )}
            </>
          )}
          <Typography style={styles.headerTitle}>{headerTitle}</Typography>
        </View>

        {showProfileIcon && (
          <TouchableOpacity
            onPress={() => navigation.navigate('ProfileScreen')}
            style={styles.profileButton}
            activeOpacity={0.7}>
            <Image
              source={require('@/assets/images/userAvatar.png')}
              style={styles.profileImage}
            />
          </TouchableOpacity>
        )}
      </View>
      {disableScrollView ? (
        <View style={styles.scrollContentContainer}>
          {children}
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContentContainer}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          refreshControl={refreshControl}>
          {children}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    minHeight: 56,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuButton: {
    padding: 8,
    marginRight: 12,
    borderRadius: 8,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
    borderRadius: 8,
  },
  leftIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  profileButton: {
    padding: 4,
    borderRadius: 20,
  },
  profileImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#F3F4F6',
  },
  scrollContentContainer: {
    flexGrow: 1,
    backgroundColor: '#F9FAFB',
  },
});
