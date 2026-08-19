import React, {useState, useMemo, useEffect, useRef} from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  Pressable,
  ListRenderItem,
  Alert,
  RefreshControl,
  UIManager,
  findNodeHandle,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import CustomButton from '@/components/ui/CustomButton';
import ActionMenu, {MenuAction} from '@/components/ui/ActionMenu';
import {
  useFetchJobsQuery,
  useLazyFetchJobsQuery,
  useCloseJobMutation,
} from '@/services/job.service';
import {nextPage, setPage} from '@/store/slices/pagination.slice';
import {useDispatch, useSelector} from 'react-redux';
import {Job, JobStatus, JobStatusColor} from '@/types/job';
import {selectCurrentPage} from '@/store/slices/pagination.selector';
import {formatDate} from '@/utils/functions';
import {
  DrawerActions,
  NavigationProp,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import {RootStackParamList} from '@/utils/intefaces';
import {showSuccessToast, showErrorToast, showInfoToast} from '@/utils/toast';
import ConfirmationDialog from '@/components/ui/ConfirmationDialog';
import {useConfirmationDialog} from '@/hooks/useConfirmationDialog';

const JobManagement: React.FC = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [search, setSearch] = useState('');
  const page = useSelector(selectCurrentPage);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [selectedJobStatus, setSelectedJobStatus] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{x: number; y: number} | null>(null);
  const closeJobDialog = useConfirmationDialog();
  const menuButtonRefs = useRef<{[key: string]: View | null}>({});
  const dispatch = useDispatch();
  const [triggerFetch] = useLazyFetchJobsQuery();
  const {data, isFetching, refetch} = useFetchJobsQuery(
    {page, limit: 10, search},
    {skip: false},
  );
  const [closeJob, {isLoading: isClosing}] = useCloseJobMutation();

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

  const loadMore = () => {
    if (!isFetching && data?.hasMore) {
      dispatch(nextPage());
    }
  };

  const getMenuActions = (jobStatus: string | null): MenuAction[] => {
    if (!jobStatus) {
      return [{label: 'View Details', value: 'view', icon: 'eye'}];
    }
    
    const statusLower = jobStatus.toLowerCase();
    const isClosed = statusLower === JobStatus.CLOSED || statusLower === JobStatus.CANCELLED;
    
    const actions: MenuAction[] = [
      {label: 'View Details', value: 'view', icon: 'eye'},
    ];
    
    // Only show Edit and Close for non-closed jobs
    if (!isClosed) {
      actions.push(
        {label: 'Edit Job', value: 'edit', icon: 'edit-2'},
        {label: 'Duplicate', value: 'duplicate', icon: 'copy'},
        {label: 'Close Job', value: 'close', icon: 'x-circle', destructive: true},
      );
    } else {
      // For closed jobs, only show Duplicate
      actions.push(
        {label: 'Duplicate', value: 'duplicate', icon: 'copy'},
      );
    }
    
    return actions;
  };

  const handleCloseJob = async (jobId: string) => {
    closeJobDialog.showConfirmation({
      title: 'Close Job',
      message: 'Are you sure you want to close this job? This action cannot be undone.',
      confirmText: 'Close Job',
      cancelText: 'Cancel',
      variant: 'danger',
      icon: 'x-circle',
      onConfirm: async () => {
        try {
          await closeJob(jobId).unwrap();
          showSuccessToast('Job closed successfully');
          refetch();
        } catch (error: any) {
          showErrorToast('Failed to close job', error);
        }
      },
    });
  };

  const handleMenuAction = (action: string) => {
    if (!selectedJobId) return;
    
    setMenuVisible(false);
    if (action === 'view') {
      navigation.navigate('JobDetails', {jobId: selectedJobId});
    } else if (action === 'edit') {
      navigation.navigate('UpdateJob', {jobId: selectedJobId});
    } else if (action === 'duplicate') {
      // TODO: Implement duplicate functionality
      showInfoToast('Info', 'Duplicate functionality coming soon');
    } else if (action === 'close') {
      handleCloseJob(selectedJobId);
    }
  };


  useEffect(() => {
    if (search.trim() === '') return;

    dispatch(setPage(1));

    const handler = setTimeout(() => {
      triggerFetch({page: 1, limit: 10, search}); // ✅ Explicit new page
    }, 400);

    return () => clearTimeout(handler);
  }, [search, triggerFetch]);

  const getStatusBadgeStyle = (status: string) => {
    const statusUpper = status.toUpperCase();
    const color =
      JobStatusColor[statusUpper as keyof typeof JobStatusColor] || '#9E9E9E';
    
    if (statusUpper === JobStatus.ACTIVE) {
      return {backgroundColor: '#ECFDF5', borderColor: '#10B981', color: '#059669'};
    } else if (statusUpper === JobStatus.ONGOING) {
      return {backgroundColor: '#FFF7E6', borderColor: '#FCA311', color: '#D97706'};
    } else if (statusUpper === JobStatus.CLOSED || statusUpper === JobStatus.CANCELLED) {
      return {backgroundColor: '#FEF2F2', borderColor: '#EF4444', color: '#DC2626'};
    }
    return {backgroundColor: '#F3F4F6', borderColor: '#9CA3AF', color: '#6B7280'};
  };

  const renderItem: ListRenderItem<Job> = ({item}) => {
    const statusStyle = getStatusBadgeStyle(item.status);
    
    return (
      <TouchableOpacity
        style={styles.jobCard}
        onPress={() => {
          navigation.navigate('JobDetails', {jobId: item._id});
        }}
        activeOpacity={0.8}>
        {/* Header Section */}
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderContent}>
            <View style={styles.jobIconContainer}>
              <Feather name="briefcase" size={20} color="#FCA311" />
            </View>
            <View style={styles.jobTitleContainer}>
              <Typography style={styles.jobTitle} numberOfLines={2}>
                {item.jobTitle || 'N/A'}
              </Typography>
            </View>
          </View>
          <TouchableOpacity
            ref={ref => {
              if (ref) menuButtonRefs.current[item._id] = ref;
            }}
            style={styles.menuButton}
            onPress={e => {
              e.stopPropagation();
              setSelectedJobId(item._id);
              setSelectedJobStatus(item.status);
              const handle = findNodeHandle(menuButtonRefs.current[item._id]);
              if (handle) {
                UIManager.measure(handle, (x, y, width, height, pageX, pageY) => {
                  setMenuPosition({x: pageX + width, y: pageY + height});
                  setMenuVisible(true);
                });
              } else {
                setMenuVisible(true);
              }
            }}
            activeOpacity={0.7}>
            <Feather name="more-vertical" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Status Badge */}
        <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor, borderColor: statusStyle.borderColor}]}>
          <Typography style={[styles.statusText, {color: statusStyle.color}]}>
            {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
          </Typography>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details Section */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="calendar" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Posted:</Typography>
            <Typography style={styles.detailValue}>
              {formatDate(item.createdAt)}
            </Typography>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="users" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Applicants:</Typography>
            <Typography style={styles.detailValue}>
              {item.applicantsCount || 0}
            </Typography>
          </View>

          {item.workLocation && (
            <View style={styles.detailRow}>
              <View style={styles.detailIconContainer}>
                <Feather name="map-pin" size={16} color="#6B7280" />
              </View>
              <Typography style={styles.detailLabel}>Location:</Typography>
              <Typography style={styles.detailValue} numberOfLines={1}>
                {item.workLocation}
              </Typography>
            </View>
          )}

          {item.amount && (
            <View style={styles.detailRow}>
              <View style={styles.detailIconContainer}>
                <Feather name="dollar-sign" size={16} color="#6B7280" />
              </View>
              <Typography style={styles.detailLabel}>Pay:</Typography>
              <Typography style={styles.detailValue}>
                ${item.amount}/{item.paymentType || 'hour'}
              </Typography>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const screenWidth = Dimensions.get('window').width;
  const isSmallScreen = screenWidth < 375;

  return (
    <>
      <DrawerHeaderWrapper 
        headerTitle="Job Management" 
        leftIcon="briefcase"
        disableScrollView={true}>
      <View style={styles.container}>
        <View style={styles.headerSection}>
          <Typography style={styles.heading}>Job Listings</Typography>
          <Typography style={styles.subHeading}>
            Manage and track your job postings
          </Typography>
        </View>

        <TouchableOpacity
          style={styles.createButton}
          onPress={() => {
            navigation.navigate('CreateNewJobSection');
            navigation.dispatch(DrawerActions.closeDrawer());
          }}
          activeOpacity={0.8}>
          <Feather name="plus-circle" size={20} color="#fff" />
          <Typography style={styles.createButtonText}>
            Create A New Job
          </Typography>
        </TouchableOpacity>

        <View style={styles.filterSection}>
          <View style={styles.countContainer}>
            <Typography style={styles.countText}>
              {data?.jobs?.length || 0} {data?.jobs?.length === 1 ? 'Job' : 'Jobs'}
            </Typography>
          </View>

          <View style={styles.searchContainer}>
            <View style={styles.searchIconContainer}>
              <Feather name="search" size={18} color="#9CA3AF" />
            </View>
            <TextInput
              style={styles.searchInput}
              placeholder="Search jobs by title, location..."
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

        <FlatList
          data={data?.jobs ?? []}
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
            ) : !data?.hasMore && data?.jobs?.length ? (
              <View style={styles.endContainer}>
                <Typography style={styles.endText}>— End of list —</Typography>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="briefcase" size={64} color="#D1D5DB" />
              <Typography style={styles.emptyText}>
                {search ? 'No matching jobs found' : 'No jobs posted yet'}
              </Typography>
              <Typography style={styles.emptySubtext}>
                {search
                  ? 'Try adjusting your search terms'
                  : 'Create your first job posting to get started'}
              </Typography>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />

        <ActionMenu
          visible={menuVisible}
          onClose={() => {
            setMenuVisible(false);
            setSelectedJobId(null);
            setSelectedJobStatus(null);
            setMenuPosition(null);
          }}
          onSelect={handleMenuAction}
          actions={getMenuActions(selectedJobStatus)}
          position={menuPosition || undefined}
        />
      </View>
    </DrawerHeaderWrapper>
      <ConfirmationDialog
        visible={closeJobDialog.visible}
        onClose={closeJobDialog.hideConfirmation}
        onConfirm={closeJobDialog.handleConfirm}
        title={closeJobDialog.options?.title || ''}
        message={closeJobDialog.options?.message || ''}
        confirmText={closeJobDialog.options?.confirmText}
        cancelText={closeJobDialog.options?.cancelText}
        variant={closeJobDialog.options?.variant}
        icon={closeJobDialog.options?.icon}
        loading={closeJobDialog.loading}
      />
    </>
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
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCA311',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  filterSection: {
    marginBottom: 16,
  },
  countContainer: {
    marginBottom: 12,
  },
  countText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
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
  listContent: {
    paddingTop: 8,
    paddingBottom: 20,
  },
  jobCard: {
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
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardHeaderContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  jobIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  jobTitleContainer: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 24,
  },
  menuButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 16,
  },
  detailsContainer: {
    // gap: 12, // Not supported in all RN versions
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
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
  detailLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginRight: 8,
    minWidth: 80,
  },
  detailValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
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

export default JobManagement;