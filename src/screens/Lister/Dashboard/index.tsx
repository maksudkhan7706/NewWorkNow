import React, {useState} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  TextInput,
  FlatList,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import Typography from '@/components/ui/Typography';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import Feather from 'react-native-vector-icons/Feather';
import CustomDropdown from '@/components/ui/CustomDropdown';
import {
  useFetchDashboardQuery,
  useFetchUpcomingShiftsQuery,
} from '@/services/dashboard.service';
import {RootStackParamList} from '@/utils/intefaces';
import {formatDate} from '@/utils/functions';
import SetupCard from './components/SetupCard';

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
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const {data: dashboardData, isLoading, refetch} = useFetchDashboardQuery();
  const {data: upcomingData, isLoading: upcomingLoading, refetch: refetchUpcoming} =
    useFetchUpcomingShiftsQuery({page: 1, limit: 10});

  const upcomingShiftUsers = upcomingData?.shifts || [];
  const screenWidth = Dimensions.get('window').width;
  const isSmallScreen = screenWidth < 375;

  const [selectedTimeframe, setSelectedTimeframe] = useState('All-time');
  const [search, setSearch] = useState('');

  const timeframeOptions = [
    {label: 'All-time', value: 'All-time'},
    {label: 'This Week', value: 'This Week'},
    {label: 'This Month', value: 'This Month'},
  ];

  const filteredData = upcomingShiftUsers.filter(item => {
    const assignee = item.assignees?.[0];
    const name = `${assignee?.first_name || ''} ${
      assignee?.last_name || ''
    }`.toLowerCase();
    const email = (assignee as any)?.email?.toLowerCase() || '';
    const searchLower = search.toLowerCase();
    const matchesSearch =
      name.includes(searchLower) || email.includes(searchLower);
    const matchesTimeframe = isWithinTimeframe(
      item.startDate,
      selectedTimeframe,
    );
    return matchesSearch && matchesTimeframe;
  });

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetch(), refetchUpcoming()]);
    } finally {
      setRefreshing(false);
    }
  };

  // Refetch data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refetch();
      refetchUpcoming();
    }, [refetch, refetchUpcoming]),
  );

  if (isLoading || upcomingLoading) {
    return (
      <DrawerHeaderWrapper headerTitle="Dashboard" leftIcon="grid">
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#FCA311" />
          <Typography style={styles.loaderText}>
            Loading Dashboard...
          </Typography>
        </View>
      </DrawerHeaderWrapper>
    );
  }

  const renderShiftCard = ({item}: {item: any}) => {
    const assignee = item.assignees?.[0];
    const start = new Date(item.startDate);
    const end = new Date(item.endDate);
    const formatDateShort = (d: Date) =>
      d.toLocaleString('en-US', {month: 'short', day: 'numeric'});
    const status =
      item.status.charAt(0).toUpperCase() +
      item.status.slice(1).replace('_', ' ');

    const shiftId = item._id || item.shiftId;
    
    const getStatusBadgeStyle = () => {
      const statusLower = status.toLowerCase();
      if (statusLower.includes('progress')) {
        return {backgroundColor: '#ECFDF5', color: '#059669'};
      } else if (statusLower.includes('completed')) {
        return {backgroundColor: '#F3F4F6', color: '#6B7280'};
      }
      return {backgroundColor: '#FFF7E6', color: '#FCA311'};
    };

    const statusStyle = getStatusBadgeStyle();
    
    return (
      <TouchableOpacity
        style={styles.shiftCard}
        onPress={() => {
          if (shiftId) {
            navigation.navigate('ShiftDetails', {shiftId});
          }
        }}
        activeOpacity={0.8}>
        <View style={styles.shiftCardHeader}>
          <View style={styles.shiftHeaderLeft}>
            <TouchableOpacity
              onPress={() => {
                if (assignee?._id) {
                  navigation.navigate('SeekerDetails', {seekerId: assignee._id});
                }
              }}
              activeOpacity={0.7}
              style={styles.shiftAvatarContainer}>
              <Typography style={styles.shiftAvatarText}>
                {assignee?.first_name?.charAt(0)?.toUpperCase() || 'U'}
              </Typography>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (assignee?._id) {
                  navigation.navigate('SeekerDetails', {seekerId: assignee._id});
                }
              }}
              activeOpacity={0.7}
              style={styles.shiftNameContainer}>
              <Typography style={styles.shiftWorkerName}>
                {assignee?.first_name} {assignee?.last_name}
              </Typography>
              <Typography style={styles.shiftWorkerLabel}>Worker</Typography>
            </TouchableOpacity>
          </View>
          <View style={[styles.shiftStatusBadge, {backgroundColor: statusStyle.backgroundColor}]}>
            <Typography style={[styles.shiftStatusText, {color: statusStyle.color}]}>
              {status}
            </Typography>
          </View>
        </View>

        <View style={styles.shiftDivider} />

        <View style={styles.shiftDetailsContainer}>
          <View style={styles.shiftDetailRow}>
            <View style={styles.shiftDetailIconContainer}>
              <Feather name="calendar" size={16} color="#6B7280" />
            </View>
            <View style={styles.shiftDetailContent}>
              <Typography style={styles.shiftDetailLabel}>Date</Typography>
              <Typography style={styles.shiftDetailValue}>
                {formatDateShort(start)} - {formatDateShort(end)}
              </Typography>
            </View>
          </View>

          <View style={styles.shiftDetailRow}>
            <View style={styles.shiftDetailIconContainer}>
              <Feather name="clock" size={16} color="#6B7280" />
            </View>
            <View style={styles.shiftDetailContent}>
              <Typography style={styles.shiftDetailLabel}>Shift Time</Typography>
              <Typography style={styles.shiftDetailValue}>
                {item.startTime} - {item.endTime}
              </Typography>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <DrawerHeaderWrapper 
      headerTitle="Dashboard" 
      leftIcon="grid"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={['#FCA311']}
          tintColor="#FCA311"
        />
      }>
      <View style={styles.container}>
        {/* Quick Summary Section */}
        <View style={styles.quickSummaryHeader}>
          <Typography style={styles.sectionTitle}>Quick Summary</Typography>
        </View>

        {/* Quick Summary Cards */}
        <View style={styles.statsContainer}>
          <TouchableOpacity
            style={[styles.statCard, {marginRight: 12}]}
            onPress={() => {
              (navigation as any).navigate('OnboardingFlow', {
                screen: 'Tabs',
                params: {screen: 'Jobs'},
              });
            }}
            activeOpacity={0.8}>
            <View style={[styles.statIconContainer, styles.statIconOrange]}>
              <Feather name="briefcase" size={22} color="#FCA311" />
            </View>
            <Typography style={styles.statLabel}>Active Jobs</Typography>
            <Typography style={styles.statValue}>
              {dashboardData?.activeJobs ?? 0}
            </Typography>
            <TouchableOpacity
              style={styles.statButton}
              onPress={() => {
                (navigation as any).navigate('OnboardingFlow', {
                  screen: 'Create New JobSection',
                });
              }}
              activeOpacity={0.7}>
              <Typography style={styles.statButtonText}>Post A New Job</Typography>
            </TouchableOpacity>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => {
              (navigation as any).navigate('OnboardingFlow', {
                screen: 'Tabs',
                params: {screen: 'Applications'},
              });
            }}
            activeOpacity={0.8}>
            <View style={[styles.statIconContainer, styles.statIconGreen]}>
              <Feather name="file-text" size={22} color="#10B981" />
            </View>
            <Typography style={styles.statLabel}>Total Applications</Typography>
            <Typography style={styles.statValue}>
              {dashboardData?.totalApplications ?? 0}
            </Typography>
            <TouchableOpacity
              style={[styles.statButton, styles.statButtonGreen]}
              onPress={() => {
                (navigation as any).navigate('OnboardingFlow', {
                  screen: 'Tabs',
                  params: {screen: 'Applications'},
                });
              }}
              activeOpacity={0.7}>
              <Typography style={[styles.statButtonText, styles.statButtonTextGreen]}>
                Review Applications
              </Typography>
            </TouchableOpacity>
          </TouchableOpacity>
        </View>

        {/* Hired Workers & Payments */}
        <View style={styles.statsGridContainer}>
          {/* Hired Workers */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderWithLink}>
              <Typography style={styles.sectionHeading}>Hired Workers</Typography>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  (navigation as any).navigate('Payments');
                }}>
                <Typography style={styles.linkText}>Manage Payments →</Typography>
              </TouchableOpacity>
            </View>
            <View style={styles.statsRow}>
              <TouchableOpacity
                style={[styles.miniStatCard, {marginRight: 12}]}
                onPress={() => {
                  (navigation as any).navigate('OnboardingFlow', {
                    screen: 'Tabs',
                    params: {screen: 'ShiftManagement'},
                  });
                }}
                activeOpacity={0.7}>
                <View style={[styles.miniStatIconContainer, styles.miniStatIconOrange]}>
                  <Feather name="check-circle" size={18} color="#FCA311" />
                </View>
                <Typography style={styles.miniStatLabel}>Active Shifts</Typography>
                <Typography style={styles.miniStatValue}>
                  {dashboardData?.hiredWorkers?.activeShifts ?? 0}
                </Typography>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.miniStatCard}
                onPress={() => {
                  (navigation as any).navigate('OnboardingFlow', {
                    screen: 'Tabs',
                    params: {screen: 'ShiftManagement'},
                  });
                }}
                activeOpacity={0.7}>
                <View style={[styles.miniStatIconContainer, styles.miniStatIconGray]}>
                  <Feather name="x-circle" size={18} color="#6B7280" />
                </View>
                <Typography style={styles.miniStatLabel}>Inactive Shifts</Typography>
                <Typography style={styles.miniStatValue}>
                  {dashboardData?.hiredWorkers?.inactiveShifts ?? 0}
                </Typography>
              </TouchableOpacity>
            </View>
          </View>

          {/* Payments */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Typography style={styles.sectionHeading}>Payments</Typography>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  (navigation as any).navigate('Payments');
                }}>
                <Typography style={styles.linkText}>Manage →</Typography>
              </TouchableOpacity>
            </View>
            <View style={styles.statsRow}>
              <View style={[styles.miniStatCard, {marginRight: 10}]}>
                <View style={[styles.miniStatIconContainer, styles.miniStatIconYellow]}>
                  <Feather name="clock" size={18} color="#F59E0B" />
                </View>
                <Typography style={styles.miniStatLabel}>Pending</Typography>
                <Typography style={styles.miniStatValue}>0</Typography>
              </View>
              <View style={[styles.miniStatCard, {marginRight: 10}]}>
                <View style={[styles.miniStatIconContainer, styles.miniStatIconGreen]}>
                  <Feather name="check" size={18} color="#10B981" />
                </View>
                <Typography style={styles.miniStatLabel}>Processed</Typography>
                <Typography style={styles.miniStatValue}>0</Typography>
              </View>
              <View style={styles.miniStatCard}>
                <View style={[styles.miniStatIconContainer, styles.miniStatIconOrange]}>
                  <Feather name="dollar-sign" size={18} color="#FCA311" />
                </View>
                <Typography style={styles.miniStatLabel}>Total</Typography>
                <Typography style={styles.miniStatValue}>0</Typography>
              </View>
            </View>
          </View>
        </View>

        {/* Complete Your Setup Section */}
        <View style={styles.setupSection}>
          <SetupCard />
        </View>

        {/* Upcoming Shifts Section */}
        <View style={styles.upcomingSection}>
          <View style={styles.sectionHeaderRow}>
            <Typography style={styles.upcomingSectionTitle}>Upcoming Shifts</Typography>
            <View style={styles.timeframeContainer}>
              <CustomDropdown
                placeholder="All-time"
                items={timeframeOptions}
                value={selectedTimeframe}
                onValueChange={setSelectedTimeframe}
                style={styles.timeframeDropdown}
              />
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={styles.searchIconContainer}>
              <Feather name="search" size={18} color="#9CA3AF" />
            </View>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by Name/Email"
              placeholderTextColor="#9CA3AF"
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearch('')}
                style={styles.clearButton}
                activeOpacity={0.7}>
                <Feather name="x" size={18} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>

          {/* Shifts List */}
          {filteredData.length > 0 ? (
            <View style={styles.shiftsListContainer}>
              {filteredData.map((item) => renderShiftCard({item}))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Feather name="clock" size={48} color="#D1D5DB" />
              <Typography style={styles.emptyText}>
                {search ? 'No matching shifts found' : 'No upcoming shifts found'}
              </Typography>
              <Typography style={styles.emptySubtext}>
                {search
                  ? 'Try adjusting your search terms'
                  : 'Shifts will appear here when scheduled'}
              </Typography>
            </View>
          )}
        </View>
      </View>
    </DrawerHeaderWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
    paddingBottom: 100,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  quickSummaryHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FCA311',
    letterSpacing: 0.5,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    // gap: 12, // Not supported in all RN versions
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statIconOrange: {
    backgroundColor: '#FFF7E6',
  },
  statIconGreen: {
    backgroundColor: '#ECFDF5',
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  statButton: {
    backgroundColor: '#FFF7E6',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  statButtonGreen: {
    backgroundColor: '#ECFDF5',
  },
  statButtonText: {
    color: '#FCA311',
    fontSize: 12,
    fontWeight: '600',
  },
  statButtonTextGreen: {
    color: '#059669',
  },
  statsGridContainer: {
    marginBottom: 24,
    gap: 16,
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionHeaderWithLink: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  statsRow: {
    flexDirection: 'row',
  },
  miniStatCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  miniStatIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  miniStatIconOrange: {
    backgroundColor: '#FFF7E6',
  },
  miniStatIconGray: {
    backgroundColor: '#F3F4F6',
  },
  miniStatIconYellow: {
    backgroundColor: '#FEF3C7',
  },
  miniStatIconGreen: {
    backgroundColor: '#D1FAE5',
  },
  miniStatLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  miniStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.5,
  },
  linkText: {
    color: '#FCA311',
    fontSize: 14,
    fontWeight: '600',
  },
  setupSection: {
    marginBottom: 24,
  },
  upcomingSection: {
    marginTop: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  upcomingSectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: 0.3,
  },
  timeframeContainer: {
    width: 140,
    minWidth: 120,
  },
  timeframeDropdown: {
    marginBottom: 0,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIconContainer: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
    fontWeight: '400',
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  shiftsListContainer: {
    // gap: 12, // Not supported in all RN versions
  },
  shiftCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  shiftCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  shiftHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  shiftAvatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FCA311',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  shiftAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  shiftNameContainer: {
    flex: 1,
  },
  shiftWorkerName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2,
  },
  shiftWorkerLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  shiftStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  shiftStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  shiftDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 16,
  },
  shiftDetailsContainer: {
    gap: 12,
  },
  shiftDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shiftDetailIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  shiftDetailContent: {
    flex: 1,
  },
  shiftDetailLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  shiftDetailValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});

export default DashboardScreen;
