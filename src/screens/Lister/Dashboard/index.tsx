import React, {useRef, useState} from 'react';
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
  ActivityIndicator,
  Alert,
} from 'react-native';
import Typography from '@/components/ui/Typography';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import CommonCard from '@/components/ui/CommonCard';
import Feather from 'react-native-vector-icons/Feather';
import CustomButton from '@/components/ui/CustomButton';
import {
  useFetchDashboardQuery,
  useFetchUpcomingShiftsQuery,
} from '@/services/dashboard.service';

const isWithinTimeframe = (dateStr: string, timeframe: string) => {
  const today = new Date();
  const date = new Date(dateStr);

  if (timeframe === 'All-time') return true;

  if (timeframe === 'This Week') {
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);
    return date >= startOfWeek && date <= endOfWeek;
  }

  if (timeframe === 'This Month') {
    return (
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  return true;
};

const DashboardScreen = () => {
  const {data: dashboardData, isLoading} = useFetchDashboardQuery();
  const {data: upcomingData, isLoading: upcomingLoading} =
    useFetchUpcomingShiftsQuery({page: 1, limit: 10});

  const upcomingShiftUsers = upcomingData?.shifts || [];
  const screenWidth = Dimensions.get('window').width;

  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('All-time');
  const timeframeRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState({x: 0, y: 0});
  const [search, setSearch] = useState('');

  const timeframes = ['All-time', 'This Week', 'This Month', 'Custom'];

  const handleSelectTimeframe = (value: string) => {
    setSelectedTimeframe(value);
    setShowDropdown(false);
  };

  const filteredData = upcomingShiftUsers.filter(item => {
    const assignee = item.assignees?.[0];
    const name = `${assignee?.first_name || ''} ${
      assignee?.last_name || ''
    }`.toLowerCase();
    const matchesSearch = name.includes(search.toLowerCase());
    const matchesTimeframe = isWithinTimeframe(
      item.startDate,
      selectedTimeframe,
    );
    return matchesSearch && matchesTimeframe;
  });

  if (isLoading || upcomingLoading) {
    return (
      <DrawerHeaderWrapper headerTitle="Dashboard">
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#3371EB" />
          <Typography style={styles.loaderText}>
            Loading Dashboard...
          </Typography>
        </View>
      </DrawerHeaderWrapper>
    );
  }

  return (
    <DrawerHeaderWrapper headerTitle="Dashboard">
      <View style={styles.container}>
        {/* Quick Summary */}
        <Typography style={styles.quickText}>Quick Summary</Typography>

        <View style={styles.summaryContainer}>
          {/* Active Jobs */}
          <View style={styles.jobCard}>
            <View style={styles.jobCardInner}>
              <View style={styles.jobIconContainer}>
                <Image
                  source={require('@/assets/images/wallet.png')}
                  style={styles.cardImg}
                />
              </View>
              <Typography style={styles.labelText}>Active Jobs</Typography>
              <Typography style={styles.valueText}>
                {dashboardData?.dashboardData?.activeJobs ?? '0'}
              </Typography>
            </View>

            <CustomButton
              title="Post A New Job"
              onPress={() => Alert.alert('Button pressed')}
              backgroundColor="#EEF3FF"
              textColor="#3371EB"
              width={'98%'}
              containerStyle={styles.cardButton}
            />
          </View>

          {/* Total Applications */}
          <View style={styles.jobCard}>
            <View style={styles.jobCardInner}>
              <View
                style={[styles.jobIconContainer, {backgroundColor: '#EBFFE8'}]}>
                <Image
                  source={require('@/assets/images/greenBag.png')}
                  style={styles.cardImg}
                />
              </View>
              <Typography style={styles.labelText}>
                Total Applications
              </Typography>
              <Typography style={styles.valueText}>
                {dashboardData?.dashboardData?.totalApplications ?? '0'}
              </Typography>
            </View>

            <CustomButton
              title="Review Applications"
              onPress={() => Alert.alert('Button pressed')}
              backgroundColor="#EEF3FF"
              textColor="#3371EB"
              width={'98%'}
              containerStyle={styles.cardButton}
            />
          </View>
        </View>

        {/* Hired Workers */}
        <Typography style={[styles.sectionHeading, {marginTop: 15}]}>
          Hired Workers
        </Typography>
        <View style={styles.rowBetween}>
          <CommonCard
            title="Active Shifts"
            value={
              dashboardData?.dashboardData?.hiredWorkers?.activeShifts ?? '0'
            }
          />
          <CommonCard
            title="Inactive Shifts"
            value={
              dashboardData?.dashboardData?.hiredWorkers?.inactiveShifts ?? '0'
            }
          />
        </View>

        {/* Payments */}
        <View style={[styles.rowBetween, {marginTop: 25}]}>
          <Typography style={styles.sectionHeading}>Payments</Typography>
          <Typography style={styles.linkText}>Manage Payments</Typography>
        </View>

        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            {id: '1', title: 'Pending', value: '0'},
            {id: '2', title: 'Processed', value: '0'},
            {id: '3', title: 'Total Expenditure', value: '0'},
          ]}
          contentContainerStyle={styles._sScrollContainer}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            <CommonCard
              title={item.title}
              value={item.value}
              cardStyle={styles.paymentCard}
            />
          )}
        />

        {/* Upcoming Shifts */}
        <View style={[styles.rowBetween, {marginTop: 20}]}>
          <Typography style={styles.sectionHeading}>Upcoming Shifts</Typography>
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
                    setDropdownPosition({x: left, y: pageY + height - 10});
                    setShowDropdown(true);
                  },
                );
              }
            }}>
            <Typography style={styles.linkText}>
              Timeframe: {selectedTimeframe}
            </Typography>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Search by Name"
            style={styles.searchInput}
            placeholderTextColor="#A9A9A9"
            value={search}
            onChangeText={setSearch}
          />
          <Feather name="search" size={20} color="#A9A9A9" />
        </View>

        {/* FlatList - Upcoming Shifts */}
        <FlatList
          data={filteredData}
          keyExtractor={item => item._id}
          showsVerticalScrollIndicator={false}
          renderItem={({item}) => {
            const assignee = item.assignees?.[0];
            const start = new Date(item.startDate);
            const end = new Date(item.endDate);
            const formatDate = (d: Date) =>
              d.toLocaleString('en-US', {month: 'short', day: 'numeric'});
            const status =
              item.status.charAt(0).toUpperCase() +
              item.status.slice(1).replace('_', ' ');

            return (
              <View style={styles.userCard}>
                <View style={styles.userRow}>
                  <Image
                    source={require('@/assets/images/userProfile.png')}
                    style={styles.userIcon}
                  />
                  <Typography style={styles.userName}>
                    {assignee?.first_name} {assignee?.last_name}
                  </Typography>
                </View>
                <View style={{flexDirection: 'row', marginTop: 4}}>
                  <Typography style={styles.userDetails}>Date In: </Typography>
                  <Typography style={styles.userDetails}>
                    {formatDate(start)} - {formatDate(end)}
                  </Typography>
                </View>
                <View style={{flexDirection: 'row', marginTop: 4}}>
                  <Typography style={styles.userDetails}>
                    Shift Time:{' '}
                  </Typography>
                  <Typography style={styles.userDetails}>
                    {item.startTime} - {item.endTime}
                  </Typography>
                </View>
                <View style={{flexDirection: 'row', marginTop: 4}}>
                  <Typography style={styles.userDetails}>Status: </Typography>
                  <Typography style={styles.statusText}>{status}</Typography>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={() => (
            <Typography style={styles.emptyText}>
              No upcoming shifts found.
            </Typography>
          )}
          contentContainerStyle={{paddingBottom: 200}}
        />

        {/* Dropdown */}
        <Modal visible={showDropdown} transparent animationType="fade">
          <Pressable style={{flex: 1}} onPress={() => setShowDropdown(false)}>
            <View
              style={[
                styles.dropdownContainer,
                {
                  position: 'absolute',
                  top: dropdownPosition.y,
                  left: dropdownPosition.x,
                },
              ]}>
              {timeframes.map((t, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => handleSelectTimeframe(t)}>
                  <Typography style={styles.dropdownItem}>{t}</Typography>
                </TouchableOpacity>
              ))}
            </View>
          </Pressable>
        </Modal>
      </View>
    </DrawerHeaderWrapper>
  );
};

const styles = StyleSheet.create({
  container: {padding: 8},
  loaderContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  loaderText: {marginTop: 10, color: '#666'},
  quickText: {color: '#FCA311', fontSize: 20, fontWeight: '600'},
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  jobCard: {
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    padding: 5,
    borderRadius: 10,
    width: '48%',
  },
  jobCardInner: {paddingHorizontal: 10, marginTop: 10},
  jobIconContainer: {
    backgroundColor: '#EEF3FF',
    height: 40,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 2,
  },
  cardImg: {height: 22, width: 22, resizeMode: 'contain'},
  labelText: {color: '#676767'},
  valueText: {fontSize: 22, fontWeight: '500'},
  cardButton: {marginTop: 15, alignSelf: 'center'},
  sectionHeading: {fontSize: 20, fontWeight: '600', color: '#333'},
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkText: {color: '#3371EB', textDecorationLine: 'underline'},
  paymentCard: {width: 160, marginHorizontal: 4},
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 8,
    paddingHorizontal: 10,
    marginVertical: 15,
  },
  searchInput: {flex: 1, height: 42, fontSize: 14, color: '#000'},
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    marginHorizontal: 3,
  },
  userRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 8},
  userIcon: {width: 36, height: 36, borderRadius: 18, marginRight: 10},
  userName: {fontSize: 16, fontWeight: '600', color: '#222'},
  userDetails: {fontSize: 14, color: '#555', marginTop: 2},
  statusText: {color: '#3371EB', fontWeight: '600', marginTop: 2},
  emptyText: {textAlign: 'center', color: '#999', marginVertical: 20},
  dropdownContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    width: 150,
    paddingVertical: 8,
    paddingHorizontal: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 4,
  },
  dropdownItem: {paddingVertical: 10, color: '#15443F', fontSize: 16},
  _sScrollContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 150,
  },
});

export default DashboardScreen;
