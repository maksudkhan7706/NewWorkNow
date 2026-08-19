import {
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import React, {useState, useEffect} from 'react';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';
import {
  useGetSeekerActiveJobsQuery,
} from '@/services/dashboard.service';
import {useDispatch, useSelector} from 'react-redux';
import {nextPage, setPage} from '@/store/slices/pagination.slice';
import {selectCurrentPage} from '@/store/slices/pagination.selector';
import {RecommendedGig} from '@/types/dashboard';
import {RootStackParamList} from '@/utils/intefaces';
import {formatDate} from '@/utils/functions';

const SeekerJob = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const tabBarHeight = useBottomTabBarHeight();
  const page = useSelector(selectCurrentPage);
  const dispatch = useDispatch();
  const [search, setSearch] = useState('');

  const {data, isFetching, refetch} = useGetSeekerActiveJobsQuery({
    page,
    limit: 10,
    search: search.trim() || undefined,
  });

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Reset to page 1 when search changes
    dispatch(setPage(1));
  }, [search, dispatch]);

  // Refetch data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    dispatch(setPage(1));
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const loadMore = () => {
    if (!isFetching && data?.hasMore) {
      dispatch(nextPage());
    }
  };

  const renderItem = ({item}: {item: RecommendedGig}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        navigation.navigate('SeekerJobDetails', {jobId: item._id});
      }}
      activeOpacity={0.8}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.jobIconContainer}>
          <Feather name="briefcase" size={20} color="#FCA311" />
        </View>
        <View style={styles.titleContainer}>
          <Typography style={styles.jobTitle} numberOfLines={2}>
            {item.jobTitle || 'N/A'}
          </Typography>
          {item.matchScore && (
            <View style={styles.matchBadge}>
              <Feather name="target" size={12} color="#fff" />
              <Typography style={styles.matchText}>
                {item.matchScore}% Match
              </Typography>
            </View>
          )}
        </View>
      </View>

      {/* Description */}
      <Typography style={styles.jobDescription} numberOfLines={2}>
        {item.jobDescription}
      </Typography>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Details */}
      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <View style={styles.detailIconContainer}>
            <Feather name="map-pin" size={16} color="#6B7280" />
          </View>
          <Typography style={styles.detailText} numberOfLines={1}>
            {item.jobWorkLocation}
          </Typography>
        </View>
        <View style={styles.detailRow}>
          <View style={styles.detailIconContainer}>
            <Feather name="dollar-sign" size={16} color="#6B7280" />
          </View>
          <Typography style={styles.detailText}>
            ${item.jobAmount?.toLocaleString() || 0}{' '}
            {item.jobPaymentType === 'hourly' ? '/hr' : ''}
          </Typography>
        </View>
        <View style={styles.detailRow}>
          <View style={styles.detailIconContainer}>
            <Feather name="briefcase" size={16} color="#6B7280" />
          </View>
          <Typography style={styles.detailText}>{item.jobType || 'N/A'}</Typography>
        </View>
      </View>

      {/* Skills */}
      {item.jobRequiredSkills && item.jobRequiredSkills.length > 0 && (
        <View style={styles.skillsContainer}>
          {item.jobRequiredSkills.slice(0, 3).map((skill, index) => (
            <View key={index} style={styles.skillTag}>
              <Typography style={styles.skillText}>{skill}</Typography>
            </View>
          ))}
          {item.jobRequiredSkills.length > 3 && (
            <Typography style={styles.moreSkills}>
              +{item.jobRequiredSkills.length - 3} more
            </Typography>
          )}
        </View>
      )}

      {/* Footer */}
      <View style={styles.cardFooter}>
        <View style={styles.postedContainer}>
          <Feather name="calendar" size={14} color="#9CA3AF" />
          <Typography style={styles.postedDate}>
            {formatDate(item.createdAt)}
          </Typography>
        </View>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={e => {
            e.stopPropagation();
            navigation.navigate('SeekerJobDetails', {jobId: item._id});
          }}
          activeOpacity={0.8}>
          <Feather name="arrow-right" size={16} color="#fff" />
          <Typography style={styles.applyButtonText}>View & Apply</Typography>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SeekerHeaderWrapper
      headerTitle="Find Jobs"
      leftIcon="briefcase"
      showNotification
      disableScrollView={true}>
      <View style={styles.container}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <Typography style={styles.heading}>Job Listings</Typography>
          <Typography style={styles.subHeading}>
            Discover opportunities that match your skills
          </Typography>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchIconContainer}>
            <Feather name="search" size={18} color="#9CA3AF" />
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder="Search jobs by title, location..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#9CA3AF"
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

        {/* Total Count */}
        <View style={styles.countContainer}>
          <Typography style={styles.countText}>
            {data?.gigs?.length || 0} {data?.gigs?.length === 1 ? 'Job' : 'Jobs'} Found
          </Typography>
        </View>

        {/* Job List */}
        {isFetching && page === 1 ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#FCA311" />
          </View>
        ) : (
          <FlatList
            data={data?.gigs || []}
            keyExtractor={item => item._id}
            renderItem={renderItem}
            onEndReached={data?.hasMore ? loadMore : undefined}
            onEndReachedThreshold={0.4}
            contentContainerStyle={[
              styles.listContent,
              {paddingBottom: tabBarHeight + 16},
            ]}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={['#FCA311']}
                tintColor="#FCA311"
              />
            }
            ListFooterComponent={
              isFetching && page > 1 ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#FCA311" />
                  <Typography style={styles.loadingText}>Loading more...</Typography>
                </View>
              ) : !data?.hasMore && data?.gigs?.length ? (
                <View style={styles.endContainer}>
                  <Typography style={styles.endText}>— End of list —</Typography>
                </View>
              ) : null
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Feather name="briefcase" size={64} color="#D1D5DB" />
                <Typography style={styles.emptyText}>
                  {search
                    ? 'No matching jobs found'
                    : 'No jobs available at the moment'}
                </Typography>
                <Typography style={styles.emptySubtext}>
                  {search
                    ? 'Try adjusting your search terms'
                    : 'Check back later for new opportunities'}
                </Typography>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SeekerHeaderWrapper>
  );
};

export default SeekerJob;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: Dimensions.get('window').width < 375 ? 12 : 16,
  },
  headerSection: {
    marginBottom: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  subHeading: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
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
  countContainer: {
    marginBottom: 12,
  },
  countText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '600',
  },
  listContent: {
    paddingTop: 8,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  jobIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FCA311',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 4,
  },
  matchText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
  jobDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 16,
  },
  detailsContainer: {
    marginBottom: 12,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  detailText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    flex: 1,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  skillTag: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  skillText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
  moreSkills: {
    fontSize: 12,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  postedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  postedDate: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FCA311',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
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
  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  loadingText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
  },
  endContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  endText: {
    fontSize: 13,
    color: '#9CA3AF',
    textAlign: 'center',
  },
});
