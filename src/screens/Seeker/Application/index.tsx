import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Dimensions,
  ScrollView,
  Platform,
} from 'react-native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {NavigationProp, useNavigation} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import {
  useGetSeekerApplicationsQuery,
} from '@/services/dashboard.service';
import {useWithdrawApplicationMutation} from '@/services/application.service';
import {ApplicationStatus} from '@/types/application';
import {RootStackParamList} from '@/utils/intefaces';
import {formatDate} from '@/utils/functions';

type SeekerApplication = {
  _id: string;
  applicationId: string;
  jobId?: {
    _id: string;
    jobTitle?: string;
    jobWorkLocation?: string;
    jobAmount?: number;
    jobPaymentType?: string;
    createdBy?: {
      _id: string;
      first_name?: string;
      last_name?: string;
    };
  };
  status: string;
  appliedAt: string;
};

const SeekerApplication: React.FC = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  
  // Check if we're in tabs navigator
  const parentState = navigation.getParent()?.getState();
  const isInTabs = parentState?.type === 'tab';
  
  // Get tab bar height - use Platform constant as fallback
  const DEFAULT_TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 85 : 65;
  
  // Always call hook unconditionally (React requirement)
  let tabBarHeightRaw: number;
  try {
    tabBarHeightRaw = useBottomTabBarHeight();
  } catch {
    // If hook throws, use default height only if in tabs
    tabBarHeightRaw = isInTabs ? DEFAULT_TAB_BAR_HEIGHT : 0;
  }
  
  // Use the hook value if in tabs and valid, otherwise use calculated value
  const tabBarHeight = isInTabs && tabBarHeightRaw > 0 
    ? tabBarHeightRaw 
    : (isInTabs ? DEFAULT_TAB_BAR_HEIGHT : 0);

  const {data, isLoading, refetch, isFetching} = useGetSeekerApplicationsQuery({
    page,
    limit: 10,
    status: statusFilter !== 'all' ? statusFilter : undefined,
  });

  const [withdrawApplication, {isLoading: isWithdrawing}] =
    useWithdrawApplicationMutation();

  useEffect(() => {
    if (statusFilter !== 'all') {
      setPage(1);
    }
  }, [statusFilter]);

  const handleWithdraw = (applicationId: string) => {
    Alert.alert(
      'Withdraw Application',
      'Are you sure you want to withdraw this application?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Withdraw',
          style: 'destructive',
          onPress: async () => {
            try {
              await withdrawApplication(applicationId).unwrap();
              Alert.alert('Success', 'Application withdrawn successfully');
              refetch();
            } catch (error: any) {
              Alert.alert(
                'Error',
                error?.data?.message || 'Failed to withdraw application',
              );
            }
          },
        },
      ],
    );
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case ApplicationStatus.HIRED:
        return {backgroundColor: '#ECFDF5', color: '#059669'};
      case ApplicationStatus.SHORTLISTED:
        return {backgroundColor: '#FFF7E6', color: '#D97706'};
      case ApplicationStatus.REJECTED:
        return {backgroundColor: '#FEF2F2', color: '#DC2626'};
      case ApplicationStatus.APPLIED:
        return {backgroundColor: '#F3F4F6', color: '#374151'};
      default:
        return {backgroundColor: '#F3F4F6', color: '#374151'};
    }
  };

  const statusFilters = [
    {label: 'All', value: 'all'},
    {label: 'Applied', value: ApplicationStatus.APPLIED},
    {label: 'Shortlisted', value: ApplicationStatus.SHORTLISTED},
    {label: 'Hired', value: ApplicationStatus.HIRED},
    {label: 'Rejected', value: ApplicationStatus.REJECTED},
  ];

  const renderItem = ({item}: {item: SeekerApplication}) => {
    const statusStyle = getStatusBadgeStyle(item.status);
    const jobId = item.jobId?._id;
    const canRate = (item.status === ApplicationStatus.HIRED || item.status === 'completed') && item.jobId?.createdBy?._id;
    const listerUserId = item.jobId?.createdBy?._id;
    const listerName = item.jobId?.createdBy?.first_name 
      ? `${item.jobId.createdBy.first_name} ${item.jobId.createdBy.last_name || ''}`.trim()
      : undefined;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.jobIconContainer}>
            <Feather name="briefcase" size={20} color="#FCA311" />
          </View>
          <View style={styles.cardContent}>
            <Typography style={styles.jobTitle} numberOfLines={2}>
              {item.jobId?.jobTitle || 'N/A'}
            </Typography>
            <View style={styles.locationRow}>
              <Feather name="map-pin" size={14} color="#6B7280" />
              <Typography style={styles.location} numberOfLines={1}>
                {item.jobId?.jobWorkLocation || 'N/A'}
              </Typography>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.cardDetails}>
          <View style={styles.detailRow}>
            <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor}]}>
              <Typography style={[styles.statusText, {color: statusStyle.color}]}>
                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
              </Typography>
            </View>
            <View style={styles.metaInfo}>
              <View style={styles.metaRow}>
                <Feather name="calendar" size={14} color="#6B7280" />
                <Typography style={styles.metaText}>
                  {formatDate(item.appliedAt)}
                </Typography>
              </View>
              {item.jobId?.jobAmount && (
                <View style={styles.metaRow}>
                  <Feather name="dollar-sign" size={14} color="#6B7280" />
                  <Typography style={styles.payText}>
                    ${item.jobId.jobAmount}/{item.jobId.jobPaymentType || 'hour'}
                  </Typography>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.cardActions}>
          {jobId && (
            <TouchableOpacity
              style={styles.viewButton}
              onPress={() =>
                navigation.navigate('SeekerJobDetails', {jobId} as never)
              }
              activeOpacity={0.7}>
              <Feather name="eye" size={16} color="#FCA311" />
              <Typography style={styles.viewButtonText}>View Job</Typography>
            </TouchableOpacity>
          )}
          {canRate && (
            <TouchableOpacity
              style={styles.rateButton}
              onPress={() => {
                navigation.navigate('ReviewRating', {
                  userId: listerUserId!,
                  userName: listerName,
                  userRole: 'Gig Lister',
                  jobId: jobId,
                  applicationId: item.applicationId,
                } as never);
              }}
              activeOpacity={0.7}>
              <Feather name="star" size={16} color="#FCA311" />
              <Typography style={styles.rateButtonText}>Rate Lister</Typography>
            </TouchableOpacity>
          )}
          {item.status === ApplicationStatus.APPLIED && (
            <TouchableOpacity
              style={styles.withdrawButton}
              onPress={() => handleWithdraw(item.applicationId || item._id)}
              activeOpacity={0.7}
              disabled={isWithdrawing}>
              {isWithdrawing ? (
                <ActivityIndicator size="small" color="#DC2626" />
              ) : (
                <>
                  <Feather name="x-circle" size={16} color="#DC2626" />
                  <Typography style={styles.withdrawButtonText}>
                    Withdraw
                  </Typography>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SeekerHeaderWrapper headerTitle="My Applications">
      <View style={styles.container}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <Typography style={styles.heading}>My Applications</Typography>
          <Typography style={styles.subHeading}>
            Track the status of your job applications
          </Typography>
        </View>

        {/* Status Filters */}
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterList}>
            {statusFilters.map(filter => (
              <TouchableOpacity
                key={filter.value}
                style={[
                  styles.filterButton,
                  statusFilter === filter.value && styles.activeFilterButton,
                ]}
                onPress={() => {
                  setStatusFilter(filter.value);
                  setPage(1);
                }}
                activeOpacity={0.7}>
                <Typography
                  style={[
                    styles.filterText,
                    statusFilter === filter.value && styles.activeFilterText,
                  ]}>
                  {filter.label}
                </Typography>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Count */}
        <View style={styles.countContainer}>
          <Typography style={styles.countText}>
            {data?.applications?.length || 0}{' '}
            {data?.applications?.length === 1 ? 'Application' : 'Applications'}
          </Typography>
        </View>

        {/* Applications List */}
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#FCA311" />
          </View>
        ) : !data?.applications || data.applications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather name="file-text" size={64} color="#D1D5DB" />
            <Typography style={styles.emptyText}>
              No applications found
            </Typography>
            <Typography style={styles.emptySubtext}>
              {statusFilter !== 'all'
                ? 'Try changing the filter'
                : 'Start applying to jobs to see your applications here'}
            </Typography>
          </View>
        ) : (
          <FlatList
            data={data.applications}
            keyExtractor={item => item._id || item.applicationId}
            renderItem={renderItem}
            contentContainerStyle={[
              styles.listContent,
              {paddingBottom: tabBarHeight + 16},
            ]}
            refreshControl={
              <RefreshControl
                refreshing={isFetching && page === 1}
                onRefresh={() => {
                  setPage(1);
                  refetch();
                }}
                colors={['#FCA311']}
                tintColor="#FCA311"
              />
            }
            onEndReached={() => {
              if (data.hasMore && !isFetching) {
                setPage(prev => prev + 1);
              }
            }}
            onEndReachedThreshold={0.4}
            ListFooterComponent={
              isFetching && page > 1 ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color="#FCA311" />
                  <Typography style={styles.loadingText}>Loading more...</Typography>
                </View>
              ) : !data.hasMore && data.applications.length > 0 ? (
                <View style={styles.endContainer}>
                  <Typography style={styles.endText}>— End of list —</Typography>
    </View>
              ) : null
            }
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SeekerHeaderWrapper>
  );
};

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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterList: {
    gap: 8,
    paddingRight: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
  },
  activeFilterButton: {
    backgroundColor: '#FCA311',
    borderColor: '#FCA311',
  },
  filterText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  activeFilterText: {
    color: '#fff',
    fontWeight: '600',
  },
  countContainer: {
    marginBottom: 16,
  },
  countText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '600',
  },
  listContent: {
    paddingTop: 8,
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
    marginBottom: 16,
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
  cardContent: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  location: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 16,
  },
  cardDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  metaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  payText: {
    fontSize: 13,
    color: '#FCA311',
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA311',
    gap: 8,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FCA311',
  },
  withdrawButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DC2626',
    gap: 8,
  },
  withdrawButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#DC2626',
  },
  rateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA311',
    backgroundColor: '#FFF7E6',
    gap: 8,
  },
  rateButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FCA311',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  footerLoader: {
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

export default SeekerApplication;
