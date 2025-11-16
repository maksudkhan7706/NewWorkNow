// navigations/CustomDrawerContent.tsx
import React from 'react';
import {View, StyleSheet, TouchableOpacity, Dimensions} from 'react-native';
import {DrawerContentScrollView} from '@react-navigation/drawer';
import {DrawerActions} from '@react-navigation/native';
import type {DrawerContentComponentProps} from '@react-navigation/drawer';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';

// ⬇️ Import your SVGs here (use react-native-svg + svgr)
import {
  ApplicationManageIcon,
  DashboardIcon,
  GigSeekerManageIcon,
  JobManageIcon,
  ShiftManagementIcon,
} from '@/assets/SvgIcons';
import {useDispatch, useSelector} from 'react-redux';
import {userLogout} from '@/store/slices/user.slice';
import {selectUserDetails} from '@/store/slices/user.selector';

const drawerItems = [
  {label: 'Dashboard', labelOverride: 'Dashboard', icon: DashboardIcon},
  {label: 'Jobs', labelOverride: 'Job Management', icon: JobManageIcon},
  {
    label: 'Applications',
    labelOverride: 'Application Management',
    icon: ApplicationManageIcon,
  },
  {
    label: 'ShiftManagement',
    labelOverride: 'Shift Management',
    icon: ShiftManagementIcon,
  },
  {
    label: 'GigSeekerManagement',
    labelOverride: 'Gig Seeker Management',
    icon: GigSeekerManageIcon,
  }, // 🔁 Replace icon
];

export default function CustomDrawerContent(
  props: DrawerContentComponentProps,
) {
  const {state, navigation} = props;
  const dispatch = useDispatch();
  const userDetails = useSelector(selectUserDetails);

  const goToTab = (
    tabName: 'Dashboard' | 'Jobs' | 'Applications' | 'ShiftManagement' | 'GigSeekerManagement',
  ) => {
    navigation.navigate('Tabs', {screen: tabName});
    navigation.dispatch(DrawerActions.closeDrawer());
  };

  const tabState = state.routes.find(r => r.name === 'Tabs')?.state;
  const activeTab =
    tabState && 'index' in tabState
      ? tabState.routes[tabState?.index].name
      : 'Dashboard';

  return (
    <View style={styles.drawerContainer}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* User Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.avatarContainer}>
            <Typography style={styles.avatarText}>
              {userDetails?.first_name?.charAt(0)?.toUpperCase() || 'U'}
            </Typography>
          </View>
          <View style={styles.userInfo}>
            <Typography style={styles.userName}>
              {`${userDetails?.first_name ?? ''} ${userDetails?.last_name ?? ''}`.trim() || 'User'}
            </Typography>
            <Typography style={styles.userEmail} numberOfLines={1}>
              {userDetails?.email ?? 'N/A'}
            </Typography>
          </View>
        </View>

        {/* Navigation Items */}
        <View style={styles.menuSection}>
          {drawerItems.map(({label, labelOverride, icon: Icon}) => {
            const isActive = activeTab === label;
            return (
              <TouchableOpacity
                key={label}
                style={[styles.menuItem, isActive && styles.activeMenuItem]}
                onPress={() => goToTab(label as any)}
                activeOpacity={0.7}>
                <View style={[styles.iconContainer, isActive && styles.activeIconContainer]}>
                  <Icon
                    width={20}
                    height={20}
                    fill={isActive ? '#FCA311' : '#6B7280'}
                  />
                </View>
                <Typography style={[styles.menuLabel, isActive && styles.activeMenuLabel]}>
                  {labelOverride || label}
                </Typography>
                {isActive && <View style={styles.activeIndicator} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Profile & Logout */}
        <View style={styles.footerSection}>
          <TouchableOpacity
            style={styles.footerItem}
            onPress={() => {
              navigation.navigate('ProfileScreen');
              navigation.dispatch(DrawerActions.closeDrawer());
            }}
            activeOpacity={0.7}>
            <View style={styles.footerIconContainer}>
              <Feather name="user" size={20} color="#6B7280" />
            </View>
            <Typography style={styles.footerLabel}>Profile</Typography>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.footerItem}
            onPress={() => {
              dispatch(userLogout());
              navigation.dispatch(DrawerActions.closeDrawer());
            }}
            activeOpacity={0.7}>
            <View style={[styles.footerIconContainer, styles.logoutIconContainer]}>
              <Feather name="log-out" size={20} color="#EF4444" />
            </View>
            <Typography style={[styles.footerLabel, styles.logoutLabel]}>Logout</Typography>
          </TouchableOpacity>
        </View>
      </DrawerContentScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  drawerContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  headerSection: {
    backgroundColor: '#fff',
    paddingTop: Dimensions.get('window').height < 800 ? 40 : 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FCA311',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  userInfo: {
    marginTop: 4,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
  },
  menuSection: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginVertical: 4,
    position: 'relative',
  },
  activeMenuItem: {
    backgroundColor: '#FFF7E6',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activeIconContainer: {
    backgroundColor: '#FEF3C7',
  },
  menuLabel: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
    flex: 1,
  },
  activeMenuLabel: {
    color: '#FCA311',
    fontWeight: '600',
  },
  activeIndicator: {
    position: 'absolute',
    left: 0,
    top: '50%',
    transform: [{translateY: -12}],
    width: 4,
    height: 24,
    backgroundColor: '#FCA311',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
    marginHorizontal: 20,
  },
  footerSection: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginVertical: 4,
  },
  footerIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoutIconContainer: {
    backgroundColor: '#FEF2F2',
  },
  footerLabel: {
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  logoutLabel: {
    color: '#EF4444',
  },
});
