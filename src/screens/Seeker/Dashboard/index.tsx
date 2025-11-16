import React, {useState, useEffect} from 'react';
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
import Typography from '@/components/ui/Typography';
import Feather from 'react-native-vector-icons/Feather';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import {
  useGetSeekerDashboardStatsQuery,
  useGetSeekerRecommendedGigsQuery,
} from '@/services/dashboard.service';
import {useGetSeekerShiftsQuery} from '@/services/shifts.service';
import {RecommendedGig} from '@/types/dashboard';
import {RootStackParamList} from '@/utils/intefaces';
import {NavigationProp} from '@react-navigation/native';
import {formatDate} from '@/utils/functions';
import SetupCard from './components/SetupCard';

const DashboardScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [search, setSearch] = useState('');
  const screenWidth = Dimensions.get('window').width;
  const isSmallScreen = screenWidth < 375;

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
  });
  const {
    data: upcomingShifts,
    isLoading: isLoadingShifts,
    refetch: refetchShifts,
  } = useGetSeekerShiftsQuery({
    status: 'upcoming',
    page: 1,
    limit: 5,
  });

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchStats(), refetchGigs(), refetchShifts()]);
    } finally {
      setRefreshing(false);
    }
  };

  // Refetch data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refetchStats();
      refetchGigs();
      refetchShifts();
    }, [refetchStats, refetchGigs, refetchShifts]),
  );

  const isLoading = isLoadingStats || isLoadingGigs || isLoadingShifts;

  // Filter recommended gigs by search
  const filteredGigs = (recommendedGigs?.gigs || []).filter((gig: RecommendedGig) =>
    gig.jobTitle?.toLowerCase().includes(search.toLowerCase()) ||
    gig.jobDescription?.toLowerCase().includes(search.toLowerCase()) ||
    gig.jobWorkLocation?.toLowerCase().includes(search.toLowerCase()),
  );

  const renderGigCard = ({item}: {item: RecommendedGig}) => (
    <TouchableOpacity
      style={styles.gigCard}
      onPress={() => {
        navigation.navigate('SeekerJobDetails', {jobId: item._id});
      }}
      activeOpacity={0.8}>
      <View style={styles.gigHeader}>
        <View style={styles.gigIconContainer}>
          <Feather name="briefcase" size={20} color="#FCA311" />
        </View>
        <View style={styles.gigTitleContainer}>
          <Typography style={styles.gigTitle} numberOfLines={2}>
            {item.jobTitle || 'N/A'}
          </Typography>
          {item.matchScore && (
            <View style={styles.matchBadge}>
              <Typography style={styles.matchText}>
                {item.matchScore}% Match
              </Typography>
            </View>
          )}
        </View>
      </View>

      <Typography style={styles.gigDescription} numberOfLines={2}>
        {item.jobDescription}
      </Typography>

      <View style={styles.gigDetails}>
        <View style={styles.gigDetailRow}>
          <Feather name="map-pin" size={14} color="#6B7280" />
          <Typography style={styles.gigDetailText}>
            {item.jobWorkLocation}
          </Typography>
        </View>
        <View style={styles.gigDetailRow}>
          <Feather name="dollar-sign" size={14} color="#6B7280" />
          <Typography style={styles.gigDetailText}>
            ${item.jobAmount?.toLocaleString() || 0}{' '}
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
  );

  const renderShiftCard = (shift: any) => (
    <TouchableOpacity
      key={shift._id}
      style={styles.shiftCard}
      onPress={() => {
        navigation.navigate('SeekerShiftDetails', {shiftId: shift._id});
      }}
      activeOpacity={0.8}>
      <View style={styles.shiftHeader}>
        <View style={styles.shiftIconContainer}>
          <Feather name="clock" size={20} color="#FCA311" />
        </View>
        <View style={styles.shiftContent}>
          <Typography style={styles.shiftJobTitle} numberOfLines={2}>
            {shift.jobId?.jobTitle || 'N/A'}
          </Typography>
          <View style={styles.shiftDetails}>
            <View style={styles.shiftDetailRow}>
              <Feather name="calendar" size={14} color="#6B7280" />
              <Typography style={styles.shiftDetailText}>
                {formatDate(shift.startDate)} • {shift.startTime} - {shift.endTime}
              </Typography>
            </View>
            {shift.jobId?.jobWorkLocation && (
              <View style={styles.shiftDetailRow}>
                <Feather name="map-pin" size={14} color="#6B7280" />
                <Typography style={styles.shiftDetailText} numberOfLines={1}>
                  {shift.jobId.jobWorkLocation}
                </Typography>
              </View>
            )}
          </View>
        </View>
        <View style={styles.shiftPayContainer}>
          <Typography style={styles.shiftPayText}>
            ${shift.jobId?.jobAmount || 0}/{shift.jobId?.jobPaymentType || 'hr'}
          </Typography>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
      <SeekerHeaderWrapper
      headerTitle="Dashboard"
      leftIcon="grid">
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#FCA311']}
            tintColor="#FCA311"
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Welcome Section */}
          <View style={styles.welcomeSection}>
            <Typography style={styles.welcomeText}>
              Hi, {stats?.setupProgress?.steps?.[0]?.completed ? 'Welcome Back!' : 'Welcome!'}
            </Typography>
            <Typography style={styles.welcomeSubtext}>
              Here's your quick summary
            </Typography>
          </View>

          {/* Quick Summary Cards */}
          <View style={styles.statsContainer}>
            <TouchableOpacity
              style={styles.statCard}
              onPress={() => navigation.navigate('Tabs', {screen: 'Jobs'})}
              activeOpacity={0.8}>
              <View style={[styles.statIconContainer, styles.statIconBlue]}>
                <Feather name="briefcase" size={24} color="#FCA311" />
              </View>
              <Typography style={styles.statLabel}>Active Jobs</Typography>
              <Typography style={styles.statValue}>
                {stats?.activeJobs ?? 0}
              </Typography>
              <TouchableOpacity
                style={styles.statButton}
                onPress={() => navigation.navigate('Tabs', {screen: 'Jobs'})}
                activeOpacity={0.7}>
                <Typography style={styles.statButtonText}>Find Jobs</Typography>
              </TouchableOpacity>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.statCard}
              onPress={() => navigation.navigate('Tabs', {screen: 'Application'})}
              activeOpacity={0.8}>
              <View style={[styles.statIconContainer, styles.statIconGreen]}>
                <Feather name="file-text" size={24} color="#10B981" />
              </View>
              <Typography style={styles.statLabel}>My Applications</Typography>
              <Typography style={styles.statValue}>
                {stats?.totalApplications ?? 0}
              </Typography>
              <TouchableOpacity
                style={[styles.statButton, styles.statButtonGreen]}
                onPress={() => navigation.navigate('Tabs', {screen: 'Application'})}
                activeOpacity={0.7}>
                <Typography style={[styles.statButtonText, styles.statButtonTextGreen]}>
                  View Applications
                </Typography>
              </TouchableOpacity>
            </TouchableOpacity>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActionsSection}>
            <Typography style={styles.quickActionsTitle}>Quick Actions</Typography>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickActionsScrollContent}
              style={styles.quickActionsScrollView}>
              <TouchableOpacity
                style={styles.quickActionCard}
                onPress={() => navigation.navigate('Tabs', {screen: 'Jobs'})}
                activeOpacity={0.8}>
                <View style={[styles.quickActionIconContainer, styles.quickActionIconBlue]}>
                  <Feather name="briefcase" size={18} color="#FCA311" />
                </View>
                <Typography style={styles.quickActionLabel} numberOfLines={2}>Find Jobs</Typography>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickActionCard}
                onPress={() => navigation.navigate('Tabs', {screen: 'ShiftManagement'})}
                activeOpacity={0.8}>
                <View style={[styles.quickActionIconContainer, styles.quickActionIconOrange]}>
                  <Feather name="clock" size={18} color="#FCA311" />
                </View>
                <Typography style={styles.quickActionLabel} numberOfLines={2}>My Shifts</Typography>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickActionCard}
                onPress={() => navigation.navigate('Tabs', {screen: 'SeekerEarning'})}
                activeOpacity={0.8}>
                <View style={[styles.quickActionIconContainer, styles.quickActionIconGreen]}>
                  <Feather name="dollar-sign" size={18} color="#10B981" />
                </View>
                <Typography style={styles.quickActionLabel} numberOfLines={2}>Earnings</Typography>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickActionCard}
                onPress={() => navigation.navigate('SavedSearches')}
                activeOpacity={0.8}>
                <View style={[styles.quickActionIconContainer, styles.quickActionIconPurple]}>
                  <Feather name="bookmark" size={18} color="#8B5CF6" />
                </View>
                <Typography style={styles.quickActionLabel} numberOfLines={2}>Saved Searches</Typography>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.quickActionCard}
                onPress={() => {
                  const parent = navigation.getParent();
                  if (parent?.getState()?.type === 'tab') {
                    parent.navigate('Profile');
                  } else {
                    navigation.navigate('ProfileScreen');
                  }
                }}
                activeOpacity={0.8}>
                <View style={[styles.quickActionIconContainer, styles.quickActionIconGray]}>
                  <Feather name="user" size={18} color="#6B7280" />
                </View>
                <Typography style={styles.quickActionLabel} numberOfLines={2}>Profile</Typography>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.quickActionCard, styles.quickActionCardLast]}
                onPress={() => navigation.navigate('Tabs', {screen: 'Application'})}
                activeOpacity={0.8}>
                <View style={[styles.quickActionIconContainer, styles.quickActionIconTeal]}>
                  <Feather name="file-text" size={18} color="#14B8A6" />
                </View>
                <Typography style={styles.quickActionLabel} numberOfLines={2}>Applications</Typography>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Earnings Section */}
          {stats?.earnings && (
            <View style={styles.earningsSection}>
              <View style={styles.sectionHeader}>
                <Typography style={styles.sectionTitle}>Earnings</Typography>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Tabs', {screen: 'SeekerEarning'})}
                  activeOpacity={0.7}>
                  <Typography style={styles.seeAllText}>View All →</Typography>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('Tabs', {screen: 'SeekerEarning'})}
                activeOpacity={0.8}>
                <View style={styles.earningsCards}>
                  <View style={styles.earningsCard}>
                    <View style={[styles.earningsIconContainer, styles.earningsIconPurple]}>
                      <Feather name="dollar-sign" size={20} color="#8B5CF6" />
                    </View>
                    <Typography style={styles.earningsLabel}>Total Earnings</Typography>
                    <Typography style={styles.earningsValue}>
                      ${stats.earnings.totalExpenditure?.toLocaleString() || '0'}
                    </Typography>
                  </View>
                  <View style={styles.earningsCard}>
                    <View style={[styles.earningsIconContainer, styles.earningsIconGreen]}>
                      <Feather name="check-circle" size={20} color="#10B981" />
                    </View>
                    <Typography style={styles.earningsLabel}>Processed</Typography>
                    <Typography style={styles.earningsValue}>
                      ${stats.earnings.processed?.toLocaleString() || '0'}
                    </Typography>
                  </View>
                  <View style={styles.earningsCard}>
                    <View style={[styles.earningsIconContainer, styles.earningsIconOrange]}>
                      <Feather name="clock" size={20} color="#FCA311" />
                    </View>
                    <Typography style={styles.earningsLabel}>Pending</Typography>
                    <Typography style={styles.earningsValue}>
                      ${stats.earnings.pending?.toLocaleString() || '0'}
                    </Typography>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          )}

          {/* Setup Progress */}
          {stats?.setupProgress && (
            <View style={styles.setupCard}>
              <View style={styles.setupHeader}>
                <Typography style={styles.setupTitle}>Profile Setup Progress</Typography>
              </View>
              <View style={styles.progressContainer}>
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

          {/* Setup Card */}
          <View style={styles.setupSection}>
            <SetupCard />
          </View>

          {/* Recommended Gigs Section */}
          <View style={styles.gigsSection}>
            <View style={styles.sectionHeader}>
              <Typography style={styles.sectionTitle}>Recommended for You</Typography>
              <TouchableOpacity
                onPress={() => navigation.navigate('Tabs', {screen: 'Jobs'})}
                activeOpacity={0.7}>
                <Typography style={styles.seeAllText}>View All →</Typography>
              </TouchableOpacity>
            </View>

            {/* Search Input */}
            <View style={styles.searchContainer}>
              <View style={styles.searchIconContainer}>
                <Feather name="search" size={18} color="#9CA3AF" />
              </View>
              <TextInput
                placeholder="Search jobs..."
                style={styles.searchInput}
                placeholderTextColor="#9CA3AF"
                value={search}
                onChangeText={setSearch}
              />
              {search.trim() !== '' && (
                <TouchableOpacity
                  onPress={() => setSearch('')}
                  style={styles.clearButton}
                  activeOpacity={0.7}>
                  <Feather name="x" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>

            {/* Gigs List */}
            {isLoadingGigs ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#FCA311" />
              </View>
            ) : filteredGigs.length > 0 ? (
              <FlatList
                data={filteredGigs}
                keyExtractor={item => item._id}
                renderItem={renderGigCard}
                scrollEnabled={false}
                ListEmptyComponent={
                  <View style={styles.emptyContainer}>
                    <Feather name="briefcase" size={64} color="#D1D5DB" />
                    <Typography style={styles.emptyText}>
                      {search
                        ? 'No matching jobs found'
                        : 'No recommended gigs available'}
                    </Typography>
                  </View>
                }
              />
            ) : (
              <View style={styles.emptyContainer}>
                <Feather name="briefcase" size={64} color="#D1D5DB" />
                <Typography style={styles.emptyText}>
                  No recommended gigs available
                </Typography>
              </View>
            )}
          </View>

          {/* Upcoming Shifts */}
          {upcomingShifts?.shifts && upcomingShifts.shifts.length > 0 && (
            <View style={styles.shiftsSection}>
              <View style={styles.sectionHeader}>
                <Typography style={styles.sectionTitle}>Upcoming Shifts</Typography>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Tabs', {screen: 'ShiftManagement'})}
                  activeOpacity={0.7}>
                  <Typography style={styles.seeAllText}>View All →</Typography>
                </TouchableOpacity>
              </View>
              {upcomingShifts.shifts.slice(0, 3).map(renderShiftCard)}
            </View>
          )}
        </View>
      </ScrollView>
    </SeekerHeaderWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  content: {
    padding: Dimensions.get('window').width < 375 ? 12 : 16,
  },
  welcomeSection: {
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  welcomeSubtext: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statIconBlue: {
    backgroundColor: '#FFF7E6',
  },
  statIconGreen: {
    backgroundColor: '#ECFDF5',
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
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
    fontSize: 12,
    fontWeight: '600',
    color: '#D97706',
  },
  statButtonTextGreen: {
    color: '#059669',
  },
  earningsSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FCA311',
  },
  earningsCards: {
    flexDirection: 'row',
    gap: 12,
  },
  earningsCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  earningsIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  earningsIconPurple: {
    backgroundColor: '#F3E8FF',
  },
  earningsIconGreen: {
    backgroundColor: '#ECFDF5',
  },
  earningsIconOrange: {
    backgroundColor: '#FFF7E6',
  },
  earningsLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
  },
  earningsValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  setupCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  setupHeader: {
    marginBottom: 16,
  },
  setupTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#E5E7EB',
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
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  setupSection: {
    marginBottom: 20,
  },
  gigsSection: {
    marginBottom: 20,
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
    padding: 0,
    margin: 0,
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gigCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  gigHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  gigIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  gigTitleContainer: {
    flex: 1,
  },
  gigTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  matchBadge: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  matchText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
  gigDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  gigDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 16,
  },
  gigDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gigDetailText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  skillTag: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  skillText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
  moreSkillsText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  shiftsSection: {
    marginBottom: 20,
  },
  shiftCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  shiftHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  shiftIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  shiftContent: {
    flex: 1,
  },
  shiftJobTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  shiftDetails: {
    gap: 8,
  },
  shiftDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  shiftDetailText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    flex: 1,
  },
  shiftPayContainer: {
    marginLeft: 12,
  },
  shiftPayText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FCA311',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  quickActionsSection: {
    marginBottom: 20,
  },
  quickActionsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  quickActionsScrollView: {
    marginHorizontal: -16, // Negative margin to extend to edges
  },
  quickActionsScrollContent: {
    paddingHorizontal: 16, // Padding to match container
    paddingRight: 16,
    paddingBottom: 4, // Extra padding at bottom
  },
  quickActionCard: {
    width: 90,
    minHeight: 100,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    paddingBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    marginRight: 12, // Spacing between cards
  },
  quickActionCardLast: {
    marginRight: 0, // No margin on last card
  },
  quickActionIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionIconBlue: {
    backgroundColor: '#FFF7E6',
  },
  quickActionIconOrange: {
    backgroundColor: '#FFF7E6',
  },
  quickActionIconGreen: {
    backgroundColor: '#ECFDF5',
  },
  quickActionIconPurple: {
    backgroundColor: '#F3E8FF',
  },
  quickActionIconGray: {
    backgroundColor: '#F3F4F6',
  },
  quickActionIconTeal: {
    backgroundColor: '#F0FDFA',
  },
  quickActionLabel: {
    fontSize: 11,
    color: '#111827',
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14,
    marginTop: 4,
  },
});

export default DashboardScreen;
