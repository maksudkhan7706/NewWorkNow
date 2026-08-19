import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  ListRenderItem,
  RefreshControl,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import {NavigationProp, useNavigation, useFocusEffect} from '@react-navigation/native';

import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import CustomDropdown from '@/components/ui/CustomDropdown';
import {nextPage, setPage} from '@/store/slices/pagination.slice';
import {useDispatch, useSelector} from 'react-redux';
import {selectCurrentPage} from '@/store/slices/pagination.selector';
import {
  useFetchApplicationsQuery,
  useLazyFetchApplicationsQuery,
} from '@/services/application.service';
import {
  Application,
  ApplicationStatus,
} from '@/types/application';
import {formatDate} from '@/utils/functions';
import {RootStackParamList} from '@/utils/intefaces';

const ApplicationManagement: React.FC = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const page = useSelector(selectCurrentPage);
  const dispatch = useDispatch();

  const {data, isFetching, refetch} = useFetchApplicationsQuery({
    page,
    limit: 10,
    search: search || undefined,
    status: statusFilter || undefined,
  });

  const [triggerFetch] = useLazyFetchApplicationsQuery();
  const [refreshing, setRefreshing] = useState(false);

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

  useEffect(() => {
    dispatch(setPage(1));
  }, [statusFilter, dispatch]);

  useEffect(() => {
    if (search.trim() === '') return;

    dispatch(setPage(1));

    const handler = setTimeout(() => {
      triggerFetch({page: 1, limit: 10, search, status: statusFilter || undefined}); // ✅ Explicit new page
    }, 400);

    return () => clearTimeout(handler);
  }, [search, statusFilter, triggerFetch, dispatch]);

  const loadMore = () => {
    if (!isFetching && data?.hasMore) {
      dispatch(nextPage());
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    const statusUpper = status.toUpperCase();
    
    if (statusUpper === ApplicationStatus.HIRED) {
      return {backgroundColor: '#ECFDF5', color: '#059669'};
    } else if (statusUpper === ApplicationStatus.SHORTLISTED) {
      return {backgroundColor: '#FEF3C7', color: '#D97706'};
    } else if (statusUpper === ApplicationStatus.REJECTED) {
      return {backgroundColor: '#FEF2F2', color: '#DC2626'};
    } else if (statusUpper === ApplicationStatus.COMPLETED) {
      return {backgroundColor: '#F3F4F6', color: '#6B7280'};
    }
    return {backgroundColor: '#FEF3C7', color: '#D97706'};
  };

  const renderItem: ListRenderItem<Application> = ({item}) => {
    const statusStyle = getStatusBadgeStyle(item.applicationStatus);
    
    return (
      <TouchableOpacity
        style={styles.applicationCard}
        onPress={() => {
          navigation.navigate('ApplicationDetails', {
            applicationId: item.applicationId,
          });
        }}
        activeOpacity={0.7}>
        {/* Header Section */}
        <View style={styles.cardHeader}>
          <View style={styles.applicantInfo}>
            <View style={styles.avatarContainer}>
              <Typography style={styles.avatarText}>
                {item.applicantName?.charAt(0)?.toUpperCase() || 'A'}
              </Typography>
            </View>
            <View style={styles.applicantDetails}>
              <Typography style={styles.applicantName} numberOfLines={1}>
                {item.applicantName || 'N/A'}
              </Typography>
              <Typography style={styles.applicantLabel}>Applicant</Typography>
            </View>
          </View>
          <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor}]}>
            <Typography style={[styles.statusText, {color: statusStyle.color}]}>
              {item.applicationStatus?.charAt(0).toUpperCase() + item.applicationStatus?.slice(1) || 'N/A'}
            </Typography>
          </View>
        </View>

        {/* Details Section */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Feather name="calendar" size={16} color="#6B7280" style={styles.detailIcon} />
            <Typography style={styles.detailLabel}>Applied:</Typography>
            <Typography style={styles.detailValue}>
              {formatDate(item.appliedAt)}
            </Typography>
          </View>

          {item.jobDescription && (
            <View style={styles.detailRow}>
              <Feather name="file-text" size={16} color="#6B7280" style={styles.detailIcon} />
              <Typography style={styles.detailLabel}>Job Description:</Typography>
              <Typography style={styles.detailValue} numberOfLines={2}>
                {item.jobDescription}
              </Typography>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const statusOptions = [
    {label: 'All Statuses', value: ''},
    {label: 'Applied', value: ApplicationStatus.APPLIED},
    {label: 'Shortlisted', value: ApplicationStatus.SHORTLISTED},
    {label: 'Rejected', value: ApplicationStatus.REJECTED},
    {label: 'Hired', value: ApplicationStatus.HIRED},
    {label: 'Completed', value: ApplicationStatus.COMPLETED},
  ];

  const screenWidth = Dimensions.get('window').width;
  const isSmallScreen = screenWidth < 375;

  return (
    <DrawerHeaderWrapper 
      headerTitle="Application Management" 
      leftIcon="file-text"
      disableScrollView={true}>
      <View style={styles.container}>
        <View style={styles.headerSection}>
          <Typography style={styles.heading}>Application Listings</Typography>
          <Typography style={styles.subHeading}>
            Review and manage job applications
          </Typography>
        </View>

        <View style={styles.filterSection}>
          <View style={[
            styles.filterRow,
            isSmallScreen && styles.filterRowColumn
          ]}>
            <View style={[
              styles.dropdownContainer,
              isSmallScreen && styles.dropdownContainerFullWidth
            ]}>
              <CustomDropdown
                placeholder="All Statuses"
                items={statusOptions}
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value);
                  dispatch(setPage(1));
                }}
                style={styles.statusFilterInner}
              />
            </View>

            <View style={[
              styles.searchContainer,
              isSmallScreen && styles.searchContainerFullWidth
            ]}>
              <Feather name="search" size={18} color="#9CA3AF" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search"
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
          </View>
        </View>

        <FlatList
          data={data?.applications ?? []}
          keyExtractor={item => item.applicationId}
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
            ) : !data?.hasMore && data?.applications?.length ? (
              <View style={styles.endContainer}>
                <Typography style={styles.endText}>— End of list —</Typography>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="file-text" size={64} color="#D1D5DB" />
              <Typography style={styles.emptyText}>
                {search || statusFilter
                  ? 'No matching applications found'
                  : 'No applications found'}
              </Typography>
              <Typography style={styles.emptySubtext}>
                {search || statusFilter
                  ? 'Try adjusting your search or filter criteria'
                  : 'Applications will appear here when candidates apply'}
              </Typography>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </DrawerHeaderWrapper>
  );
};

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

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
  filterSection: {
    marginBottom: 16,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  filterRowColumn: {
    flexDirection: 'column',
  },
  dropdownContainer: {
    flex: 1,
    minWidth: 150,
    marginRight: 12,
    justifyContent: 'center',
  },
  dropdownContainerFullWidth: {
    width: '100%',
    marginRight: 0,
    marginBottom: 12,
  },
  statusFilterInner: {
    marginBottom: 0,
    height: 48,
    paddingVertical: 0,
    minHeight: 48,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    height: 48,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  searchContainerFullWidth: {
    width: '100%',
  },
  searchIcon: {
    marginRight: 10,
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
  listContent: {
    paddingTop: 8,
    paddingBottom: 20,
  },
  applicationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  applicantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FCA311',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  applicantDetails: {
    flex: 1,
  },
  applicantName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  applicantLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '400',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  detailsContainer: {
    paddingTop: 0,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailIcon: {
    marginRight: 8,
  },
  detailLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '400',
    marginRight: 6,
  },
  detailValue: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '500',
    flex: 1,
  },
  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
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
});

export default ApplicationManagement;
