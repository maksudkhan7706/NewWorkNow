import {
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import React, {useState, useEffect} from 'react';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Typography from '@/components/ui/Typography';
import {
  useGetSeekerActiveJobsQuery,
  useLazyGetSeekerActiveJobsQuery,
} from '@/services/dashboard.service';
import {useDispatch, useSelector} from 'react-redux';
import {nextPage, setPage} from '@/store/slices/pagination.slice';
import {selectCurrentPage} from '@/store/slices/pagination.selector';
import {RecommendedGig} from '@/types/dashboard';
import {RootStackParamList} from '@/utils/intefaces';
import {formatDate} from '@/utils/functions';

const SeekerJob = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const page = useSelector(selectCurrentPage);
  const dispatch = useDispatch();
  const [search, setSearch] = useState('');

  const {data, isFetching, refetch} = useGetSeekerActiveJobsQuery({
    page,
    limit: 10,
    search: search || undefined,
  });
  const [triggerFetch] = useLazyGetSeekerActiveJobsQuery();

  useEffect(() => {
    if (search.trim() === '') return;
    dispatch(setPage(1));
    const handler = setTimeout(() => {
      triggerFetch({page: 1, limit: 10, search});
    }, 400);
    return () => clearTimeout(handler);
  }, [search, triggerFetch, dispatch]);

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
      activeOpacity={0.7}>
      <View style={styles.cardHeader}>
        <Typography style={styles.jobTitle}>{item.jobTitle}</Typography>
        {item.matchScore && (
          <View style={styles.matchBadge}>
            <Typography style={styles.matchText}>
              {item.matchScore}% Match
            </Typography>
          </View>
        )}
      </View>
      <Typography style={styles.jobDescription} numberOfLines={2}>
        {item.jobDescription}
      </Typography>
      <View style={styles.jobDetails}>
        <View style={styles.detailRow}>
          <Feather name="map-pin" size={14} color="#666" />
          <Typography style={styles.detailText}>
            {item.jobWorkLocation}
          </Typography>
        </View>
        <View style={styles.detailRow}>
          <Feather name="dollar-sign" size={14} color="#666" />
          <Typography style={styles.detailText}>
            ${item.jobAmount.toLocaleString()}{' '}
            {item.jobPaymentType === 'hourly' ? '/hr' : ''}
          </Typography>
        </View>
        <View style={styles.detailRow}>
          <Feather name="briefcase" size={14} color="#666" />
          <Typography style={styles.detailText}>{item.jobType}</Typography>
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
            <Typography style={styles.moreSkills}>
              +{item.jobRequiredSkills.length - 3} more
            </Typography>
          )}
        </View>
      )}
      <View style={styles.cardFooter}>
        <Typography style={styles.postedDate}>
          Posted: {formatDate(item.createdAt)}
        </Typography>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={e => {
            e.stopPropagation();
            navigation.navigate('SeekerJobDetails', {jobId: item._id});
          }}>
          <Typography style={styles.applyButtonText}>View & Apply</Typography>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SeekerHeaderWrapper
      headerTitle="Find Jobs"
      leftIconSource={require('@/assets/images/jobManagement.png')}
      showNotification>
      <View style={styles.container}>
        {/* Search Bar */}
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Feather name="search" size={18} color="#A9A9A9" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search jobs..."
              value={search}
              onChangeText={setSearch}
              placeholderTextColor="#A9A9A9"
            />
            {search.trim() !== '' && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Feather name="x-circle" size={18} color="#A9A9A9" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Total Count */}
        <View style={styles.filterRow}>
          <Typography style={styles.totalText}>
            {data?.gigs?.length || 0} jobs found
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
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={isFetching && page === 1}
                onRefresh={() => {
                  dispatch(setPage(1));
                  refetch();
                }}
                colors={['#FCA311']}
                tintColor="#FCA311"
              />
            }
            ListFooterComponent={
              isFetching && page > 1 ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#FCA311" />
                </View>
              ) : !data?.hasMore && data?.gigs?.length ? (
                <Typography style={styles.endText}>
                  — End of list —
                </Typography>
              ) : null
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Feather name="briefcase" size={48} color="#ccc" />
                <Typography style={styles.emptyText}>
                  {search
                    ? 'No matching jobs found'
                    : 'No jobs available at the moment'}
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
    backgroundColor: '#F5F5F5',
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  searchRow: {
    marginBottom: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#000',
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  listContent: {
    paddingBottom: 120,
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  jobTitle: {
    fontSize: 18,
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
  jobDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  jobDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 12,
    color: '#666',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: 12,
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
  moreSkills: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
  },
  postedDate: {
    fontSize: 12,
    color: '#999',
  },
  applyButton: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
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
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
  },
  loadingContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  endText: {
    fontSize: 13,
    color: '#aaa',
    textAlign: 'center',
    marginVertical: 8,
  },
});
