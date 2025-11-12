import React, {useRef, useState, useEffect} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  Pressable,
  Modal,
  TextInput,
  FlatList,
  ScrollView,
  findNodeHandle,
  UIManager,
  Dimensions,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Typography from '@/components/ui/Typography';
import CommonCard from '@/components/ui/CommonCard';
import Feather from 'react-native-vector-icons/Feather';
import CustomButton from '@/components/ui/CustomButton';
import SetupCard from './components/SetupCard';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import {
  useGetSeekerDashboardStatsQuery,
  useGetSeekerRecommendedGigsQuery,
  useGetSeekerApplicationsQuery,
} from '@/services/dashboard.service';
import {useGetSeekerShiftsQuery} from '@/services/shifts.service';
import {RecommendedGig} from '@/types/dashboard';
import {formatDate} from '@/utils/functions';
import {RootStackParamList} from '@/utils/intefaces';
import {NavigationProp} from '@react-navigation/native';

const DashboardScreen = () => {
  const screenWidth = Dimensions.get('window').width;
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('All-time');
  const timeframeRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState({x: 0, y: 0});
  const timeframes = ['All-time', 'This Week', 'This Month', 'Custom'];
  const [activeTab, setActiveTab] = useState('Find Gig');
  const [search, setSearch] = useState('');

  // API Hooks
  const {data: stats, isLoading: isLoadingStats, refetch: refetchStats} =
    useGetSeekerDashboardStatsQuery();
  const {
    data: recommendedGigs,
    isLoading: isLoadingGigs,
    refetch: refetchGigs,
  } = useGetSeekerRecommendedGigsQuery({
    page: 1,
    limit: 5,
    timeframe: selectedTimeframe === 'All-time' ? undefined : selectedTimeframe.toLowerCase(),
  });
  const {
    data: applications,
    isLoading: isLoadingApplications,
    refetch: refetchApplications,
  } = useGetSeekerApplicationsQuery({page: 1, limit: 5});
  const {
    data: upcomingShifts,
    isLoading: isLoadingShifts,
    refetch: refetchShifts,
  } = useGetSeekerShiftsQuery({
    status: 'upcoming',
    page: 1,
    limit: 5,
  });

  const handleSelectTimeframe = (value: string) => {
    setSelectedTimeframe(value);
    setShowDropdown(false);
    // Refetch with new timeframe
    refetchGigs();
  };

  const handleRefresh = () => {
    refetchStats();
    refetchGigs();
    refetchApplications();
    refetchShifts();
  };

  const isLoading =
    isLoadingStats || isLoadingGigs || isLoadingApplications || isLoadingShifts;

  // Filter recommended gigs by search
  const filteredGigs = (recommendedGigs?.gigs || []).filter((gig: RecommendedGig) =>
    gig.jobTitle.toLowerCase().includes(search.toLowerCase()) ||
    gig.jobDescription?.toLowerCase().includes(search.toLowerCase()) ||
    gig.jobWorkLocation.toLowerCase().includes(search.toLowerCase()),
  );


  return (
    <SeekerHeaderWrapper
      headerTitle="Dashboard"
      leftIconSource={require("@/assets/images/dashboard.png")}
    >
      <ScrollView
        style={{flex: 1}}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            colors={['#FCA311']}
            tintColor="#FCA311"
          />
        }
        showsVerticalScrollIndicator={false}>
        <View style={{padding: 5}}>
          <Typography style={styles._sCardQuickText}>
            Hi, {stats?.setupProgress?.steps?.[0]?.completed ? 'User' : 'Welcome'}
          </Typography>
          <View style={styles._sCardMainContainer}>
            {/* Active Jobs Card */}
            <View style={styles._sIconJobStyle}>
              <View style={{paddingHorizontal: 10, marginTop: 10}}>
                <View style={styles._sJobWallet}>
                  <Image
                    resizeMode="contain"
                    source={require('@/assets/images/wallet.png')}
                    style={styles.cardImgStyle}
                  />
                </View>
                <Typography style={{color: '#676767'}}>Active Jobs</Typography>
                <Typography
                  style={{
                    fontSize: 22,
                    fontWeight: '500',
                  }}>
                  {stats?.activeJobs ?? 0}
                </Typography>
              </View>
              <CustomButton
                title="Find Jobs"
                backgroundColor="#EEF3FF"
                textColor="#3371EB"
                width={'98%'}
                containerStyle={{
                  marginTop: 15,
                  marginBottom: 0,
                  alignSelf: 'center',
                }}
                onPress={() => {
                  // Navigate to jobs screen
                  navigation.navigate('Tabs', {screen: 'Jobs'});
                }}
              />
            </View>

            {/* Total Applications Card */}
            <View style={styles._sIconJobStyle}>
              <View style={{paddingHorizontal: 10, marginTop: 10}}>
                <View style={[styles._sJobWallet, {backgroundColor: '#EBFFE8'}]}>
                  <Image
                    resizeMode="contain"
                    source={require('@/assets/images/greenBag.png')}
                    style={styles.cardImgStyle}
                  />
                </View>
                <Typography style={{color: '#676767'}}>
                  Total Applications
                </Typography>
                <Typography style={{fontSize: 22}}>
                  {stats?.totalApplications ?? 0}
                </Typography>
              </View>

              <CustomButton
                title="View Applications"
                backgroundColor="#EEF3FF"
                textColor="#3371EB"
                width={'98%'}
                containerStyle={{
                  marginTop: 15,
                  marginBottom: 0,
                  alignSelf: 'center',
                }}
                onPress={() => {
                  // Navigate to applications
                  setActiveTab('Application');
                }}
              />
            </View>
          </View>

          {/* Earnings Section */}
          {stats?.earnings && (
            <>
              <View style={[styles._sCardCommonStyle]}>
                <Typography style={[styles._sCardHeadingText, {}]}>
                  Earnings
                </Typography>
                <Typography style={styles._sCardManPaymentText}>See All</Typography>
              </View>
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles._sScrollContainer}
                data={[
                  {
                    id: '1',
                    title: 'Total Earnings',
                    value: stats.earnings.totalExpenditure?.toLocaleString() || '0',
                  },
                  {
                    id: '2',
                    title: 'Processed',
                    value: stats.earnings.processed?.toLocaleString() || '0',
                  },
                  {
                    id: '3',
                    title: 'Pending',
                    value: stats.earnings.pending?.toLocaleString() || '0',
                  },
                ]}
                keyExtractor={item => item.id}
                renderItem={({item}) => (
                  <CommonCard
                    title={item.title}
                    value={item.value}
                    cardStyle={styles._sPaymentCard}
                  />
                )}
              />
            </>
          )}

          {/* Setup Progress */}
          {stats?.setupProgress && (
            <View style={styles.setupProgressCard}>
              <Typography style={styles._sCardHeadingText}>
                Profile Setup Progress
              </Typography>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBarBackground}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${
                          (stats.setupProgress.completedSteps /
                            stats.setupProgress.totalSteps) *
                          100
                        }%`,
                      },
                    ]}
                  />
                </View>
                <Typography style={styles.progressText}>
                  {stats.setupProgress.completedSteps} of{' '}
                  {stats.setupProgress.totalSteps} steps completed
                </Typography>
              </View>
            </View>
          )}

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

          {/* Recommended Gigs Section */}
          <View style={[styles._sCardCommonStyle, {marginTop: 10}]}>
            <Typography
              style={[styles._sCardHeadingText, {marginVertical: 10}]}>
              Recommended Gigs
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
                      setDropdownPosition({x: left, y: pageY + height - 10});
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

          {/* Search Input */}
          <View style={styles.searchContainer}>
            <TextInput
              placeholder="Search jobs..."
              style={styles.searchInput}
              placeholderTextColor="#A9A9A9"
              value={search}
              onChangeText={setSearch}
            />
            <Feather name="search" size={20} color="#A9A9A9" />
          </View>

          {/* Recommended Gigs List */}
          {isLoadingGigs ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color="#FCA311" />
            </View>
          ) : filteredGigs.length > 0 ? (
            <FlatList
              data={filteredGigs}
              keyExtractor={item => item._id}
              renderItem={({item}) => (
                <TouchableOpacity
                  style={styles.gigCard}
                  onPress={() => {
                    navigation.navigate('SeekerJobDetails', {jobId: item._id});
                  }}
                  activeOpacity={0.7}>
                  <View style={styles.gigHeader}>
                    <Typography style={styles.gigTitle}>
                      {item.jobTitle}
                    </Typography>
                    {item.matchScore && (
                      <View style={styles.matchBadge}>
                        <Typography style={styles.matchText}>
                          {item.matchScore}% Match
                        </Typography>
                      </View>
                    )}
                  </View>
                  <Typography style={styles.gigDescription} numberOfLines={2}>
                    {item.jobDescription}
                  </Typography>
                  <View style={styles.gigDetails}>
                    <View style={styles.gigDetailRow}>
                      <Feather name="map-pin" size={14} color="#666" />
                      <Typography style={styles.gigDetailText}>
                        {item.jobWorkLocation}
                      </Typography>
                    </View>
                    <View style={styles.gigDetailRow}>
                      <Feather name="dollar-sign" size={14} color="#666" />
                      <Typography style={styles.gigDetailText}>
                        ${item.jobAmount.toLocaleString()}{' '}
                        {item.jobPaymentType === 'hourly' ? '/hr' : ''}
                      </Typography>
                    </View>
                  </View>
                  {item.jobRequiredSkills && item.jobRequiredSkills.length > 0 && (
                    <View style={styles.skillsContainer}>
                      {item.jobRequiredSkills.slice(0, 3).map((skill, index) => (
                        <View key={index} style={styles.skillTag}>
                          <Typography style={styles.skillText}>{skill}</Typography>
                        </View>
                      ))}
                      {item.jobRequiredSkills.length > 3 && (
                        <Typography style={styles.moreSkillsText}>
                          +{item.jobRequiredSkills.length - 3} more
                        </Typography>
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Typography style={styles.emptyText}>
                  {search
                    ? 'No matching jobs found'
                    : 'No recommended gigs available'}
                </Typography>
              }
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Typography style={styles.emptyText}>
                No recommended gigs available
              </Typography>
            </View>
          )}

          {/* Upcoming Shifts */}
          {upcomingShifts?.shifts && upcomingShifts.shifts.length > 0 && (
            <View style={styles.section}>
              <Typography style={styles._sCardHeadingText}>
                Upcoming Shifts
              </Typography>
              {upcomingShifts.shifts.slice(0, 3).map((shift: any) => (
                <TouchableOpacity
                  key={shift._id}
                  style={styles.shiftCard}
                  onPress={() => {
                    // Navigate to shift details
                    navigation.navigate('Tabs', {
                      screen: 'ShiftManagement',
                      params: {shiftId: shift.shiftId},
                    });
                  }}
                  activeOpacity={0.7}>
                  <Typography style={styles.shiftJobTitle}>
                    {shift.jobId.jobTitle}
                  </Typography>
                  <Typography style={styles.shiftDate}>
                    {formatDate(shift.startDate)} - {shift.startTime} to{' '}
                    {shift.endTime}
                  </Typography>
                  <Typography style={styles.shiftLocation}>
                    {shift.jobId.jobWorkLocation}
                  </Typography>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
        <View style={{height: 100}} />
      </ScrollView>

      {/* --- Dropdown Modal --- */}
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
  centerContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setupProgressCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  progressBarContainer: {
    marginTop: 12,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#E8E8E8',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FCA311',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
  },
  gigCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  gigHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  gigTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#15443F',
    flex: 1,
    marginRight: 8,
  },
  matchBadge: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  matchText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  gigDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  gigDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 12,
  },
  gigDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gigDetailText: {
    fontSize: 12,
    color: '#666',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  skillTag: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  skillText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '500',
  },
  moreSkillsText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  section: {
    marginTop: 16,
  },
  shiftCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  shiftJobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#15443F',
    marginBottom: 8,
  },
  shiftDate: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  shiftLocation: {
    fontSize: 12,
    color: '#999',
  },
});

export default DashboardScreen;