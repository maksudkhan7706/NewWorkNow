// screens/ProfileScreen.tsx
import React, {useState, useRef} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
  Dimensions,
  UIManager,
  findNodeHandle,
  FlatList,
  Alert,
} from 'react-native';
import type {View as ViewType} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import Typography from '@/components/ui/Typography';
import Feather from 'react-native-vector-icons/Feather';
import Octicons from 'react-native-vector-icons/Octicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useDispatch, useSelector} from 'react-redux';
import {selectUserDetails} from '@/store/slices/user.selector';
import useOptions from '@/hooks/useOptions';
import {UserRoleList} from '@/types/app';
import {userLogout} from '@/store/slices/user.slice';

const {width: screenWidth} = Dimensions.get('window');

export default function ProfileScreen() {
  const [activeAccountId, setActiveAccountId] = useState('s');
  const [showDD, setShowDD] = useState(false);
  const [ddPos, setDdPos] = useState({x: 0, y: 0});
  const userDetails = useSelector(selectUserDetails);
  const {userRoleList} = useOptions();
  const switchRef = useRef<ViewType>(null);
  const dispatch = useDispatch();

  const openDropdown = () => {
    const h = findNodeHandle(switchRef.current);
    if (h) {
      UIManager.measure(h, (_x, _y, _w, hgt, pageX, pageY) => {
        const ddWidth = 220;
        const padding = 12;
        let left = pageX;
        if (pageX + ddWidth + padding > screenWidth) {
          left = screenWidth - ddWidth - padding;
        }
        setDdPos({x: left, y: pageY + hgt - 25});
        setShowDD(true);
      });
    }
  };

  const renderAccountItem = ({item}: {item: (typeof userRoleList)[0]}) => {
    const isActive = item.value === activeAccountId;
    return (
      <TouchableOpacity
        onPress={() => {
          setActiveAccountId(item.value);
          setShowDD(false);
        }}
        style={[styles.ddItem, isActive && {backgroundColor: '#EEF3FF'}]}>
        <Typography style={{flex: 1}}>{item.label}</Typography>
        {isActive && <Feather name="check" size={18} color="#3371EB" />}
      </TouchableOpacity>
    );
  };

  /* ------------ JSX ------------- */
  return (
    <View style={{flex: 1, backgroundColor: '#fff'}}>
      <View style={{padding: 16}}>
        {/* User card */}
        <View style={styles.userCard}>
          <Image
            source={require('@/assets/images/userAvatar.png')}
            style={styles.avatar}
          />
          <View style={{flex: 1}}>
            <Typography style={styles.userName}>
              {`${userDetails?.first_name ?? ''} ${
                userDetails?.last_name ?? ''
              }`}
            </Typography>
            <Typography style={styles.userEmail}>
              {userDetails?.email ?? ''}
            </Typography>
            <Typography style={styles.userAccount}>
              {userDetails && <>Account: {UserRoleList[userDetails.role]}</>}
            </Typography>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* My Profile */}
        <TouchableOpacity style={styles.optionRow}>
          <Feather name="user" size={20} color="#999" />
          <Typography style={styles.optionLabel}>Update Profile</Typography>
        </TouchableOpacity>

        {/* Switch Account */}
        <TouchableOpacity
          ref={switchRef}
          style={styles.optionRow}
          onPress={openDropdown}>
          <Octicons name="arrow-switch" size={20} color="#999" />
          <Typography style={styles.optionLabel}>Switch Account</Typography>
        </TouchableOpacity>

        {/* Delete Account */}
        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => {
            Alert.alert(
              'Delete Account',
              'Are you sure you want to delete your account? This action cannot be undone.',
              [
                {
                  text: 'Cancel',
                  onPress: () => console.log('Cancel Pressed'),
                  style: 'cancel',
                },
                {
                  text: 'Delete',
                  onPress: () => {
                    console.log('Account deleted');
                  },
                  style: 'destructive',
                },
              ],
              {cancelable: false},
            );
          }}>
          <MaterialCommunityIcons
            name="delete-outline"
            size={20}
            color="#D33131"
          />
          <Typography style={[styles.optionLabel, {color: '#D33131'}]}>
            Delete Account
          </Typography>
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity
          style={styles.optionRow}
          onPress={() => {
            dispatch(userLogout());
          }}>
          <Icon name="log-out-outline" size={24} color="#000" />
          <Typography style={styles.optionLabel}>Logout</Typography>
        </TouchableOpacity>
      </View>

      {/* ── Dropdown Modal ───────────────────────────── */}
      <Modal visible={showDD} transparent animationType="fade">
        <Pressable style={styles.ddBackdrop} onPress={() => setShowDD(false)}>
          <View
            style={[
              styles.ddContainer,
              {top: ddPos.y, left: ddPos.x, width: '92%'},
            ]}>
            <FlatList
              data={userRoleList}
              keyExtractor={item => item.value}
              renderItem={renderAccountItem}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

/* ---------------- styles ---------------- */
const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    elevation: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 16,
    color: '#15443F',
  },
  userCard: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 16,
  },
  userName: {fontSize: 18, fontWeight: '600', color: '#333'},
  userEmail: {fontSize: 14, color: '#666', marginVertical: 4},
  userAccount: {fontSize: 13, color: '#3371EB'},

  divider: {
    height: 1,
    backgroundColor: '#E6E6E6',
    marginVertical: 12,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  optionLabel: {
    fontSize: 16,
    color: '#15443F',
    marginLeft: 10,
  },

  /* dropdown */
  ddBackdrop: {
    flex: 1,
  },
  ddContainer: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 6,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
  },
  ddItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
});
