import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  ScrollView,
  Platform,
} from 'react-native';
import {showSuccessToast, showErrorToast} from '@/utils/toast';
import ConfirmationDialog from '@/components/ui/ConfirmationDialog';
import {useConfirmationDialog} from '@/hooks/useConfirmationDialog';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {NavigationProp, useNavigation, useFocusEffect} from '@react-navigation/native';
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
import type {SeekerApplication as SeekerApplicationType} from '@/types/dashboard';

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
  const withdrawDialog = useConfirmationDialog();

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (statusFilter !== 'all') {
      setPage(1);
    }
  }, [statusFilter]);

  // Refetch data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const handleWithdraw = (applicationId: string) => {
    withdrawDialog.showConfirmation({
      title: 'Withdraw Application',
      message: 'Are you sure you want to withdraw this application?',
      confirmText: 'Withdraw',
      cancelText: 'Cancel',
      variant: 'danger',
      icon: 'x-circle',
      onConfirm: async () => {
        try {
          await withdrawApplication(applicationId).unwrap();
          showSuccessToast('Application withdrawn successfully');
          refetch();
        } catch (error: any) {
          showErrorToast('Failed to withdraw application', error);
        }
      },
    });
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

  const renderItem = ({item}: {item: SeekerApplicationType}) => {
    const statusStyle = getStatusBadgeStyle(item.status || '');
    // Handle both cases: jobId as object or as string
    const jobIdObj = typeof item.jobId === 'object' && item.jobId !== null ? item.jobId : null;
    const jobId = jobIdObj?._id || (typeof item.jobId === 'string' ? item.jobId : undefined);
    // Note: createdBy is not part of the SeekerApplication type from API
    // Rating functionality may need to be updated when API provides this data
    const canRate = false; // Disabled until API provides createdBy data
    const listerUserId = undefined;
    const listerName = undefined;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.jobIconContainer}>
            <Feather name="briefcase" size={20} color="#FCA311" />
          </View>
          <View style={styles.cardContent}>
            <Typography style={styles.jobTitle} numberOfLines={2}>
              {jobIdObj?.jobTitle || 'N/A'}
            </Typography>
            <View style={styles.locationRow}>
              <Feather name="map-pin" size={14} color="#6B7280" />
              <Typography style={styles.location} numberOfLines={1}>
                {jobIdObj?.jobWorkLocation || 'N/A'}
              </Typography>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.cardDetails}>
          <View style={styles.detailRow}>
            <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor}]}>
              <Typography style={[styles.statusText, {color: statusStyle.color}]}>
                {item.status
                  ? item.status.charAt(0).toUpperCase() + item.status.slice(1)
                  : 'N/A'}
              </Typography>
            </View>
            <View style={styles.metaInfo}>
              <View style={styles.metaRow}>
                <Feather name="calendar" size={14} color="#6B7280" />
                <Typography style={styles.metaText}>
                  {formatDate(item.appliedAt)}
                </Typography>
              </View>
              {jobIdObj?.jobAmount && (
                <View style={styles.metaRow}>
                  <Feather name="dollar-sign" size={14} color="#6B7280" />
                  <Typography style={styles.payText}>
                    ${jobIdObj.jobAmount}/{jobIdObj.jobPaymentType || 'hour'}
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
                  applicationId: item._id,
                });
              }}
              activeOpacity={0.7}>
              <Feather name="star" size={16} color="#FCA311" />
              <Typography style={styles.rateButtonText}>Rate Lister</Typography>
            </TouchableOpacity>
          )}
          {item.status === ApplicationStatus.APPLIED && (
            <TouchableOpacity
              style={styles.withdrawButton}
              onPress={() => handleWithdraw(item._id)}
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
    <>
      <SeekerHeaderWrapper
        headerTitle="My Applications"
        leftIcon="file-text"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#FCA311']}
            tintColor="#FCA311"
          />
        }>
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
          <View style={styles.listContainer}>
            <View style={[styles.listContent, {paddingBottom: tabBarHeight + 16}]}>
              {data.applications.map(item => (
                <View key={item._id}>
                  {renderItem({item})}
                </View>
              ))}
              {isFetching && page > 1 && (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color="#FCA311" />
                  <Typography style={styles.loadingText}>Loading more...</Typography>
                </View>
              )}
              {!data.hasMore && data.applications.length > 0 && (
                <View style={styles.endContainer}>
                  <Typography style={styles.endText}>— End of list —</Typography>
                </View>
              )}
            </View>
          </View>
        )}
    </View>
    </SeekerHeaderWrapper>
      <ConfirmationDialog
        visible={withdrawDialog.visible}
        onClose={withdrawDialog.hideConfirmation}
        onConfirm={withdrawDialog.handleConfirm}
        title={withdrawDialog.options?.title || ''}
        message={withdrawDialog.options?.message || ''}
        confirmText={withdrawDialog.options?.confirmText}
        cancelText={withdrawDialog.options?.cancelText}
        variant={withdrawDialog.options?.variant}
        icon={withdrawDialog.options?.icon}
        loading={withdrawDialog.loading}
      />
    </>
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
  listContainer: {
    flex: 1,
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
