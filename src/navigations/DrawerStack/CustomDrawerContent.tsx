// navigations/CustomDrawerContent.tsx
import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Image} from 'react-native';
import {DrawerContentScrollView} from '@react-navigation/drawer';
import {DrawerActions} from '@react-navigation/native';
import type {DrawerContentComponentProps} from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/Ionicons';

// ⬇️ Import your SVGs here (use react-native-svg + svgr)
import {
  ApplicationManageIcon,
  DashboardIcon,
  GigSeekerManageIcon,
  JobManageIcon,
  ShiftManagementIcon,
} from '@/assets/SvgIcons';
import {useDispatch} from 'react-redux';
import {userLogout} from '@/store/slices/user.slice';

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

  const goToTab = (
    tabName: 'Dashboard' | 'Jobs' | 'Applications' | 'ShiftManagement',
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
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={styles.container}>
      {drawerItems.map(({label, labelOverride, icon: Icon}) => {
        const isActive = activeTab === label;
        return (
          <TouchableOpacity
            key={label}
            style={[styles.item, isActive && styles.activeItem]}
            onPress={() => goToTab(label as any)}>
            <Icon
              width={22}
              height={22}
              fill={isActive ? '#FCA311' : '#888'}
              style={styles.icon}
            />
            <Text style={[styles.label]}>{labelOverride || label}</Text>
          </TouchableOpacity>
        );
      })}

      {/* Divider */}
      <View style={styles.divider} />

      {/* Profile Screen */}
      <TouchableOpacity
        style={styles.item}
        onPress={() => {
          navigation.navigate('ProfileScreen');
          navigation.dispatch(DrawerActions.closeDrawer());
        }}>
        <Image
          source={require('@/assets/images/userAvatar.png')}
          style={{width: 25, height: 25, borderRadius: 100}}
        />
        <Text style={styles.label}>Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.item}
        onPress={() => {
          dispatch(userLogout());
          navigation.dispatch(DrawerActions.closeDrawer());
        }}>
        <Icon name="log-out-outline" size={24} color="#000" />
        <Text style={styles.label}>Logout</Text>
      </TouchableOpacity>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
    marginHorizontal: 8,
    marginVertical: 4,
  },
  activeItem: {
    backgroundColor: '#FCA311',
  },
  label: {
    fontSize: 16,
    marginLeft: 12,
    color: '#15443F',
    fontWeight: '500',
  },
  activeLabel: {
    color: '#FCA311',
    fontWeight: '600',
  },
  icon: {
    alignSelf: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 10,
    marginHorizontal: 12,
  },
});
