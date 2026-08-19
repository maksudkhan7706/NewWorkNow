import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  UIManager,
  findNodeHandle,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import Feather from 'react-native-vector-icons/Feather';
import ActionMenu, {MenuAction} from '@/components/ui/ActionMenu';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {useDispatch, useSelector} from 'react-redux';
import {
  useFetchShiftsQuery,
  useLazyFetchShiftsQuery,
} from '@/services/shifts.service';
import {nextPage, setPage} from '@/store/slices/pagination.slice';
import {selectCurrentPage} from '@/store/slices/pagination.selector';
import {Shift} from '@/types/shifts';
import {RootStackParamList} from '@/utils/intefaces';
import {formatDate} from '@/utils/functions';

const ShiftManagement: React.FC = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const page = useSelector(selectCurrentPage);
  const dispatch = useDispatch();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const [search, setSearch] = useState('');

  // API hook
  const {data, isFetching, refetch} = useFetchShiftsQuery(
    {
      page: page || 1,
      limit: 10,
      search: search || undefined,
    },
    {
      // Force refetch when arguments change (including page)
      refetchOnMountOrArgChange: true,
    },
  );

  const [refreshing, setRefreshing] = useState(false);

  // Reset page when search changes
  useEffect(() => {
    dispatch(setPage(1));
  }, [search, dispatch]);

  // Refetch data when screen comes into focus (only if on page 1)
  useFocusEffect(
    React.useCallback(() => {
      if (page === 1) {
        refetch();
      }
    }, [refetch, page]),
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

  // pagination load more
  const loadMore = () => {
    if (!isFetching && data?.hasMore) {
      dispatch(nextPage());
    }
  };

  const [menuVisibleId, setMenuVisibleId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{x: number; y: number} | null>(null);
  const menuButtonRefs = useRef<{[key: string]: View | null}>({});

  const menuActions: MenuAction[] = [
    {label: 'View Details', value: 'view', icon: 'eye'},
    {label: 'Edit Shift', value: 'edit', icon: 'edit-2'},
    {label: 'Delete', value: 'delete', icon: 'trash-2', destructive: true},
  ];

  const handleMenuAction = (action: string, shiftId: string) => {
    if (action === 'view') {
      navigation.navigate('ShiftDetails', {shiftId});
    } else if (action === 'edit') {
      navigation.navigate('UpdateShift', {shiftId});
    } else if (action === 'delete') {
      // TODO: Implement delete functionality
      console.log('Delete shift:', shiftId);
    }
  };

  const getStatusLabel = (status: string) => {
    if (!status) return 'N/A';
    switch (status.toLowerCase()) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
      case 'in-progress':
        return 'In Progress';
      case 'scheduled':
        return 'Scheduled';
      case 'pending':
        return 'Pending';
      case 'missed':
        return 'Missed';
      case 'cancelled':
      case 'canceled':
        return 'Cancelled';
      default:
        return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    const statusLower = status.toLowerCase();
    
    if (statusLower.includes('completed')) {
      return {backgroundColor: '#F3F4F6', color: '#6B7280'};
    } else if (statusLower.includes('progress')) {
      return {backgroundColor: '#ECFDF5', color: '#059669'};
    } else if (statusLower.includes('scheduled')) {
      return {backgroundColor: '#FFF7E6', color: '#FCA311'};
    } else if (statusLower.includes('cancelled') || statusLower.includes('canceled')) {
      return {backgroundColor: '#FEF2F2', color: '#DC2626'};
    } else if (statusLower.includes('missed')) {
      return {backgroundColor: '#FEF2F2', color: '#DC2626'};
    }
    return {backgroundColor: '#FEF3C7', color: '#D97706'};
  };

  const renderItem = ({item}: {item: Shift}) => {
    const shiftId = item._id; // Use _id consistently
    const assignee = Array.isArray(item.assignees) && item.assignees.length > 0
      ? (typeof item.assignees[0] === 'object' ? item.assignees[0] : null)
      : null;
    const createdByName = item.createdBy
      ? item.createdBy.first_name === 'FirstName' && item.createdBy.last_name === 'LastName'
        ? 'N/A'
        : `${item.createdBy.first_name || ''} ${item.createdBy.last_name || ''}`.trim()
      : assignee
      ? `${assignee.first_name || ''} ${assignee.last_name || ''}`.trim()
      : 'N/A';

    const statusStyle = getStatusBadgeStyle(item.status);

    return (
      <TouchableOpacity
        style={styles.shiftCard}
        onPress={() => {
          navigation.navigate('ShiftDetails', {shiftId: item._id});
        }}
        activeOpacity={0.8}>
        {/* Header Section */}
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderContent}>
            <View style={styles.shiftIconContainer}>
              <Feather name="clock" size={20} color="#FCA311" />
            </View>
            <View style={styles.shiftTitleContainer}>
              <Typography style={styles.shiftTitle} numberOfLines={2}>
                {item.jobId?.jobTitle || 'N/A'}
              </Typography>
              {item.jobId?.preferredShift && (
                <Typography style={styles.shiftType}>
                  {item.jobId.preferredShift}
                </Typography>
              )}
            </View>
          </View>
          <TouchableOpacity
            ref={ref => {
              if (ref) menuButtonRefs.current[shiftId] = ref;
            }}
            onPress={e => {
              e.stopPropagation();
              const handle = findNodeHandle(menuButtonRefs.current[shiftId]);
              if (handle) {
                UIManager.measure(handle, (x, y, width, height, pageX, pageY) => {
                  setMenuPosition({x: pageX + width, y: pageY + height});
                  setMenuVisibleId(shiftId);
                });
              } else {
                setMenuVisibleId(shiftId);
              }
            }}
            style={styles.menuButton}
            activeOpacity={0.7}>
            <Feather name="more-vertical" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Status Badge */}
        <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor}]}>
          <Typography style={[styles.statusText, {color: statusStyle.color}]}>
            {getStatusLabel(item.status)}
          </Typography>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details Section */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="user" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Worker:</Typography>
            <Typography style={styles.detailValue} numberOfLines={1}>
              {createdByName}
            </Typography>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="calendar" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Date:</Typography>
            <Typography style={styles.detailValue}>
              {item.startDate
                ? formatDate(item.startDate)
                : 'N/A'}
            </Typography>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="clock" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Time:</Typography>
            <Typography style={styles.detailValue}>
              {item.startTime && item.endTime
                ? `${item.startTime} - ${item.endTime}`
                : item.startTime || 'N/A'}
            </Typography>
          </View>

          {item.location && (
            <View style={styles.detailRow}>
              <View style={styles.detailIconContainer}>
                <Feather name="map-pin" size={16} color="#6B7280" />
              </View>
              <Typography style={styles.detailLabel}>Location:</Typography>
              <Typography style={styles.detailValue} numberOfLines={1}>
                {item.location}
              </Typography>
            </View>
          )}
        </View>

        <ActionMenu
          visible={menuVisibleId === shiftId}
          onClose={() => {
            setMenuVisibleId(null);
            setMenuPosition(null);
          }}
          onSelect={action => handleMenuAction(action, shiftId)}
          actions={menuActions}
          position={menuPosition || undefined}
        />
      </TouchableOpacity>
    );
  };

  const filteredData = (data?.shifts ?? []).filter(item => {
    const text = search.toLowerCase();
    return (
      item.jobId?.jobTitle?.toLowerCase().includes(text) ||
      item.jobId?.preferredShift?.toLowerCase().includes(text) ||
      `${item.createdBy?.first_name} ${item.createdBy?.last_name}`
        .toLowerCase()
        .includes(text) ||
      new Date(item.startDate)
        .toLocaleDateString()
        .toLowerCase()
        .includes(text) ||
      item.status?.toLowerCase().includes(text) ||
      item?.location?.toLowerCase().includes(text)
    );
  });

  const screenWidth = Dimensions.get('window').width;
  const isSmallScreen = screenWidth < 375;

  return (
    <DrawerHeaderWrapper 
      headerTitle="Shift Management" 
      leftIcon="clock"
      disableScrollView={true}
    >
      <View style={styles.container}>
        <View style={styles.headerSection}>
          <Typography style={styles.heading}>Shift Listings</Typography>
          <Typography style={styles.subHeading}>
            Manage and track your shifts
          </Typography>
        </View>

        <TouchableOpacity
          style={styles.createButton}
          onPress={() => (navigation as any).navigate('CreateShift')}
          activeOpacity={0.8}>
          <Feather name="plus-circle" size={20} color="#fff" />
          <Typography style={styles.createButtonText}>
            Create A New Shift
          </Typography>
        </TouchableOpacity>

        <View style={styles.filterSection}>
          <View style={styles.countContainer}>
            <Typography style={styles.countText}>
              {data?.shifts?.length || 0} {data?.shifts?.length === 1 ? 'Shift' : 'Shifts'}
            </Typography>
          </View>

          <View style={styles.searchContainer}>
            <View style={styles.searchIconContainer}>
              <Feather name="search" size={18} color="#9CA3AF" />
            </View>
            <TextInput
              style={styles.searchInput}
              placeholder="Search shifts by title, worker, location..."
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
          data={filteredData ?? []}
          renderItem={renderItem}
          keyExtractor={item => item._id}
          onEndReached={() => {
            if (data?.hasMore && !isFetching) {
              loadMore();
            }
          }}
          onEndReachedThreshold={0.4}
          contentContainerStyle={[
            styles.listContent,
            {paddingBottom: tabBarHeight + 16},
          ]}
          showsVerticalScrollIndicator={false}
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
            ) : !data?.hasMore && data?.shifts?.length ? (
              <View style={styles.endContainer}>
                <Typography style={styles.endText}>— End of list —</Typography>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="clock" size={64} color="#D1D5DB" />
              <Typography style={styles.emptyText}>
                {search ? 'No matching shifts found' : 'No shifts created yet'}
              </Typography>
              <Typography style={styles.emptySubtext}>
                {search
                  ? 'Try adjusting your search terms'
                  : 'Create your first shift to get started'}
              </Typography>
            </View>
          }
        />
      </View>
    </DrawerHeaderWrapper>
  );
};

export default ShiftManagement;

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
  shiftIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  shiftTitleContainer: {
    flex: 1,
  },
  shiftTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 24,
    marginBottom: 4,
  },
  shiftType: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '400',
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
