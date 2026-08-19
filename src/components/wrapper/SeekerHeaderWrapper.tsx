// components/SeekerHeaderWrapper.tsx
import React from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  StatusBar,
  RefreshControl,
  RefreshControlProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import Typography from '../ui/Typography';
import { ScrollView } from 'react-native-gesture-handler';
import Feather from 'react-native-vector-icons/Feather';
import {useGetUnreadCountQuery} from '@/services/notification.service';

interface SeekerHeaderWrapperProps {
  children: React.ReactNode;
  headerTitle?: string;
  // Left icon - can be Feather icon name or image source
  leftIcon?: string; // Feather icon name
  leftIconSource?: any; // Image source (deprecated, use leftIcon instead)
  onLeftIconPress?: () => void;
  // Back button
  showBackButton?: boolean;
  onBackPress?: () => void;
  // Right side
  showNotification?: boolean;
  showProfileIcon?: boolean; // Show/hide profile icon on right side
  rightIconSource?: any;
  onRightIconPress?: () => void;
  // Refresh control
  refreshControl?: React.ReactElement<RefreshControlProps>;
  // Scroll handler for pagination
  onScroll?: (event: any) => void;
  // Disable ScrollView wrapper (for screens that handle their own scrolling)
  disableScrollView?: boolean;
}

export default function SeekerHeaderWrapper({
  children,
  headerTitle = 'Header Title',
  // left
  leftIcon,
  leftIconSource,
  onLeftIconPress,
  // back
  showBackButton = false,
  onBackPress,
  // right
  showNotification = true,
  showProfileIcon = true,
  rightIconSource = require('@/assets/images/userAvatar.png'),
  onRightIconPress,
  // refresh
  refreshControl,
  // scroll
  onScroll,
  // disable scroll view
  disableScrollView = false,
}: SeekerHeaderWrapperProps) {
  const navigation: any = useNavigation();
  const {data: unreadData} = useGetUnreadCountQuery(undefined, {
    skip: !showNotification,
    pollingInterval: 30000, // Poll every 30 seconds
  });

  const unreadCount = unreadData?.unreadCount || 0;

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  const handleProfilePress = () => {
    if (onRightIconPress) {
      onRightIconPress();
      return;
    }
    
    // Check if we're in a tab navigator
    const parent = navigation.getParent();
    const isInTabs = parent?.getState()?.type === 'tab';
    
    if (isInTabs) {
      // Navigate to Profile tab
      parent?.navigate('Profile');
    } else {
      // Navigate to ProfileScreen in stack
      navigation.navigate('ProfileScreen');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar backgroundColor={'#fff'} barStyle={'dark-content'} />
      <View style={styles.header}>
        {/* Left side → Back Button or Icon/Image + Title */}
        <View style={styles.headerLeft}>
          {showBackButton ? (
            <TouchableOpacity
              onPress={handleBackPress}
              style={styles.backButton}
              activeOpacity={0.7}>
              <Feather name="arrow-left" size={20} color="#111827" />
            </TouchableOpacity>
          ) : (
            <>
              {leftIcon ? (
                <TouchableOpacity
                  onPress={onLeftIconPress || (() => {})}
                  style={styles.leftIconContainer}
                  activeOpacity={0.7}>
                  <Feather name={leftIcon as any} size={20} color="#FCA311" />
                </TouchableOpacity>
              ) : leftIconSource ? (
                <TouchableOpacity
                  onPress={onLeftIconPress || (() => {})}
                  style={styles.leftIconContainer}
                  activeOpacity={0.7}>
                  <Image source={leftIconSource} style={styles.leftIconImage} />
                </TouchableOpacity>
              ) : null}
            </>
          )}
          <Typography style={styles.headerTitle}>{headerTitle}</Typography>
        </View>

        {/* Right side */}
        <View style={styles.rightIconsContainer}>
          {showNotification && (
            <TouchableOpacity
              onPress={() => navigation.navigate('Notifications')}
              style={styles.notificationButton}
              activeOpacity={0.7}>
              <View style={styles.notificationIconContainer}>
                <Feather name="bell" size={18} color="#111827" />
                {unreadCount > 0 && (
                  <View style={styles.notificationBadge}>
                    <Typography style={styles.badgeText}>
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </Typography>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}
          {showProfileIcon && (
            <TouchableOpacity
              onPress={handleProfilePress}
              activeOpacity={0.7}
              style={styles.profileButton}>
              <Image source={rightIconSource} style={styles.rightIconImage} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content */}
      {disableScrollView ? (
        <View style={styles.scrollContentContainer}>
          {children}
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContentContainer}
          nestedScrollEnabled={true}
          refreshControl={refreshControl}
          onScroll={onScroll}
          scrollEventThrottle={400}>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    ...Platform.select({
      android: {
        elevation: 2,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
    }),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  leftIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  leftIconImage: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    tintColor: '#FCA311',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: 0.2,
  },
  rightIconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationButton: {
    position: 'relative',
  },
  notificationIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  profileButton: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  rightIconImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  scrollContentContainer: {
    flexGrow: 1,
    backgroundColor: '#F9FAFB',
  },
});
