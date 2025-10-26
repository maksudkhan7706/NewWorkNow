import React, { useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  Pressable,
  Modal,
  TextInput,
  FlatList,
  findNodeHandle,
  UIManager,
  Dimensions,
  Alert,
} from 'react-native';
import Typography from '@/components/ui/Typography';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import CommonCard from '@/components/ui/CommonCard';
import Feather from 'react-native-vector-icons/Feather';
import CustomButton from '@/components/ui/CustomButton';
import SetupCard from './components/SetupCard';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';

const DashboardScreen = () => {
  const screenWidth = Dimensions.get('window').width;
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('All-time');
  const timeframeRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState({ x: 0, y: 0 });
  const timeframes = ['All-time', 'This Week', 'This Month', 'Custom'];
  const [activeTab, setActiveTab] = useState('Find Gig');
  const [search, setSearch] = useState('');

  const handleSelectTimeframe = (value: string) => {
    setSelectedTimeframe(value);
    setShowDropdown(false);
  };

  const upcomingShiftUsers = [
    {
      id: '1',
      name: 'Security',
      date: 'Jan 02, 2026',
      status: 'Cancelled',
    },
    {
      id: '2',
      name: 'John Doe',
      date: 'Dec 18, 2025',
      status: 'Confirmed',
    },
    {
      id: '3',
      name: 'Security',
      date: 'Jan 02, 2026',
      status: 'Cancelled',
    },
    {
      id: '4',
      name: 'Jenny Wilson',
      date: 'Jan 02, 2026',
      status: 'Cancelled',
    },
  ];
  const filteredData = upcomingShiftUsers.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase()),
  );


  return (
    <SeekerHeaderWrapper
      headerTitle="Dashboard"
      leftIconSource={require("@/assets/images/dashboard.png")}
    >
      <View style={{ padding: 5 }}>
        <Typography style={styles._sCardQuickText}>Hi, Sarah Johnson</Typography>
        <View style={styles._sCardMainContainer}>
          {/* //Active Job Card */}
          <View style={styles._sIconJobStyle}>
            <View style={{ paddingHorizontal: 10, marginTop: 10 }}>
              <View style={styles._sJobWallet}>
                <Image
                  resizeMode="contain"
                  source={require('@/assets/images/wallet.png')}
                  style={styles.cardImgStyle}
                />
              </View>
              <Typography style={{ color: '#676767' }}>Active Jobs</Typography>
              <Typography
                style={{
                  fontSize: 22,
                  fontWeight: '500',
                }}>
                23,425
              </Typography>
            </View>
            <CustomButton
              title="Post A New Job"
              backgroundColor="#EEF3FF"
              textColor="#3371EB"
              width={'98%'}
              containerStyle={{
                marginTop: 15,
                marginBottom: 0,
                alignSelf: 'center',
              }}
            />
          </View>

          {/* //Total Application */}
          <View style={styles._sIconJobStyle}>
            <View style={{ paddingHorizontal: 10, marginTop: 10 }}>
              <View style={[styles._sJobWallet, { backgroundColor: '#EBFFE8' }]}>
                <Image
                  resizeMode="contain"
                  source={require('@/assets/images/greenBag.png')}
                  style={styles.cardImgStyle}
                />
              </View>
              <Typography style={{ color: '#676767' }}>
                Total Application
              </Typography>
              <Typography style={{ fontSize: 22 }}>23,425</Typography>
            </View>

            <CustomButton
              title="Review Applications"
              backgroundColor="#EEF3FF"
              textColor="#3371EB"
              width={'98%'}
              containerStyle={{
                marginTop: 15,
                marginBottom: 0,
                alignSelf: 'center',
              }}
            />
          </View>
        </View>
        {/* //Payments Section */}
        <View style={[styles._sCardCommonStyle]}>
          <Typography style={[styles._sCardHeadingText, {}]}>
            Earning
          </Typography>
          <Typography style={styles._sCardManPaymentText}>
            See
          </Typography>
        </View>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles._sScrollContainer}
          data={[
            { id: '1', title: 'Total Expenditure', value: '6376' },
            { id: '2', title: 'Processed', value: '2444' },
            { id: '3', title: 'Pending', value: '987' },
          ]}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <CommonCard
              title={item.title}
              value={item.value}
              cardStyle={styles._sPaymentCard}
            />
          )}
        />

        {/*Tabs */}
        <Typography style={[styles._sCardHeadingText, { marginVertical: 0, marginBottom: 15 }]}>
          Quick access
        </Typography>

        <View style={styles.tabsRow}>
          {['Find Gig', 'Application', 'Earning', 'My Shift'].map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabButton,
                activeTab === tab && styles.activeTabButton,
              ]}>
              <Typography
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}>
                {tab}
              </Typography>
            </TouchableOpacity>
          ))}
        </View>
        {/* Complete Your Setup */}
        {activeTab === 'Find Gig' && (
          <View style={{ paddingHorizontal: 16 }}>
            <SetupCard />
          </View>
        )}

        {/* --- Recommended gigs Heading --- */}
        <View style={[styles._sCardCommonStyle, { marginTop: 10 }]}>
          <Typography style={[styles._sCardHeadingText, { marginVertical: 10 }]}>
            Recommended gigs
          </Typography>
          <TouchableOpacity
            ref={timeframeRef}
            onPress={() => {
              const handle = findNodeHandle(timeframeRef.current);
              if (handle) {
                UIManager.measure(
                  handle,
                  (x, y, width, height, pageX, pageY) => {
                    const dropdownWidth = 150;
                    const padding = 10;
                    let left = pageX;
                    if (pageX + dropdownWidth + padding > screenWidth) {
                      left = screenWidth - dropdownWidth - padding;
                    }
                    setDropdownPosition({ x: left, y: pageY + height - 10 });
                    setShowDropdown(true);
                  },
                );
              }
            }}>
            <Typography style={styles._sCardManPaymentText}>
              Timeframe: {selectedTimeframe}
            </Typography>
          </TouchableOpacity>
        </View>
        {/* --- Search Input --- */}
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Search by Name/Email"
            style={styles.searchInput}
            placeholderTextColor="#A9A9A9"
            value={search}
            onChangeText={setSearch}
          />
          <Feather name="search" size={20} color="#A9A9A9" />
        </View>

        {/* --- FlatList --- */}
        <FlatList
          data={filteredData}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.userCard}>
              <View style={styles.userRow}>
                <View style={styles.userIcon} />
                <Typography style={styles.userName}>{item.name}</Typography>
              </View>
              <Typography style={styles.userDetails}>
                Date: {item.date} | Status:{' '}
                <Typography style={{ fontWeight: '400', color: '#3371EB' }}>
                  {item.status}
                </Typography>
              </Typography>
            </View>
          )}
          ListEmptyComponent={
            <Typography style={{ textAlign: 'center', marginTop: 20 }}>
              No users found.
            </Typography>
          }
        />

        {/* --- Dropdown Modal --- */}
        <Modal visible={showDropdown} transparent animationType="fade">
          <Pressable style={{ flex: 1 }} onPress={() => setShowDropdown(false)}>
            <View
              style={[
                styles.dropdownContainer,
                {
                  position: 'absolute',
                  top: dropdownPosition.y,
                  left: dropdownPosition.x,
                },
              ]}>
              {timeframes.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleSelectTimeframe(item)}>
                  <Typography style={styles.dropdownItem}>{item}</Typography>
                </TouchableOpacity>
              ))}
            </View>
          </Pressable>
        </Modal>
      </View>
      <View style={{ height: 100 }} />
    </SeekerHeaderWrapper>
  );
};

const styles = StyleSheet.create({
  cardImgStyle: {
    height: 22,
    width: 22,
    resizeMode: 'contain',
  },
  _sCardQuickText: {
    color: '#FCA311',
    fontSize: 20,
    fontWeight: '600',
  },
  _sCardMainContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  _sIconJobStyle: {
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    padding: 5,
    borderRadius: 10,
    width: '48%',
  },
  _sJobWallet: {
    backgroundColor: '#EEF3FF',
    height: 40,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 2,
  },

  _sCardHeadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
    marginTop: 15
  },
  _sCardManPaymentText: {
    color: '#3371EB',
    textDecorationLine: 'underline',
  },
  _sCardCommonStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  _sScrollContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  _sPaymentCard: {
    width: 160,
  },
  dropdownContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    width: 150,
    paddingVertical: 8,
    paddingHorizontal: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  dropdownItem: {
    paddingVertical: 10,
    color: '#15443F',
    fontSize: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 8,
    paddingHorizontal: 10,
    marginVertical: 15,
  },
  searchInput: {
    flex: 1,
    height: 42,
    fontSize: 14,
    color: '#000',
  },
  userCard: {
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#FAFBFF',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  userIcon: {
    backgroundColor: '#DBDBDB',
    borderRadius: 2,
    padding: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },

  userName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1C',
    marginLeft: 15
  },
  userDetails: {
    fontSize: 13,
    color: '#666',
  },

  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  tabButton: {
    paddingVertical: 4,
    paddingHorizontal: 15,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#D5D7DA'

  },
  activeTabButton: {
    backgroundColor: '#F4A420',
  },
  tabText: {
    fontSize: 12,
    color: '#555',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default DashboardScreen;