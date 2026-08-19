import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Dimensions,
} from 'react-native';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import ShiftCard from './components/ShiftCard';
import {useGetSeekerShiftsQuery} from '@/services/shifts.service';
import {RootStackParamList} from '@/utils/intefaces';
import {formatDate} from '@/utils/functions';
import Feather from 'react-native-vector-icons/Feather';
import {setPage, nextPage} from '@/store/slices/pagination.slice';
import {selectCurrentPage} from '@/store/slices/pagination.selector';

const statusMap = {
  'Upcoming': 'upcoming' as const,
  'Applied': 'applied' as const,
  'Shortlisted': 'shortlisted' as const,
  'Completed': 'completed' as const,
};

const SeekerShift = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const tabBarHeight = useBottomTabBarHeight();
  const dispatch = useDispatch();
  const page = useSelector(selectCurrentPage);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'applied' | 'shortlisted' | 'completed'>('upcoming');
  const [showRightFade, setShowRightFade] = useState(false);
  const [showLeftFade, setShowLeftFade] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const scrollViewRef = React.useRef<ScrollView>(null);
  const loadingMoreRef = React.useRef(false);

  const queryArgs = {
    status: activeTab,
    page: page || 1,
    limit: 10,
  };

  const {data, isLoading, refetch, isFetching} = useGetSeekerShiftsQuery(
    queryArgs,
    {
      // Force refetch when arguments change (including page)
      refetchOnMountOrArgChange: true,
    },
  );

  // Reset page when tab changes
  useEffect(() => {
    dispatch(setPage(1));
  }, [activeTab, dispatch]);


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

  // Use onScroll to detect when user scrolls near the end (for pagination)
  const handleScroll = (event: any) => {
    const {layoutMeasurement, contentOffset, contentSize} = event.nativeEvent;
    const paddingToBottom = 400; // Trigger when 400px from bottom
    const isCloseToBottom =
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom;

    if (
      isCloseToBottom &&
      data?.hasMore &&
      !isFetching &&
      !refreshing &&
      !loadingMoreRef.current
    ) {
      loadingMoreRef.current = true;
      loadMore();
      // Reset after a delay to allow next page to load
      setTimeout(() => {
        loadingMoreRef.current = false;
      }, 1000);
    }
  };

  const loadMore = () => {
    // Only load more if we're not already fetching and there's more data
    if (!isFetching && !loadingMoreRef.current && data?.hasMore) {
      loadingMoreRef.current = true;
      dispatch(nextPage());
      // Reset the ref after a short delay
      setTimeout(() => {
        loadingMoreRef.current = false;
      }, 500);
    }
  };

  const tabs = ['Upcoming', 'Applied', 'Shortlisted', 'Completed'];

  return (
    <SeekerHeaderWrapper
      headerTitle="Shift Management"
      leftIcon="clock"
      disableScrollView={true}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={400}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#FCA311']}
            tintColor="#FCA311"
          />
        }
        contentContainerStyle={{flexGrow: 1}}>
        <View style={styles.container}>
        {/* Tabs */}
        <View style={styles.tabsWrapper}>
          {showLeftFade && (
            <LinearGradient
              colors={['rgba(249, 250, 251, 1)', 'rgba(249, 250, 251, 0)']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={[styles.fadeGradient, styles.fadeLeft]}
            />
          )}
          <ScrollView
            ref={scrollViewRef}
            horizontal
            showsHorizontalScrollIndicator={true}
            onScroll={(event) => {
              const {contentOffset, contentSize, layoutMeasurement} = event.nativeEvent;
              const scrollX = contentOffset.x;
              const maxScrollX = contentSize.width - layoutMeasurement.width;
              
              setShowLeftFade(scrollX > 10);
              setShowRightFade(scrollX < maxScrollX - 10);
            }}
            onContentSizeChange={(width) => {
              const screenWidth = Dimensions.get('window').width;
              setShowRightFade(width > screenWidth - 32);
            }}
            contentContainerStyle={styles.tabsContainer}>
            {tabs.map(tab => {
              const tabKey = statusMap[tab as keyof typeof statusMap];
              return (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveTab(tabKey)}
                  style={[
                    styles.tabButton,
                    activeTab === tabKey && styles.activeTabButton,
                  ]}
                  activeOpacity={0.7}>
                  <Typography
                    style={[
                      styles.tabText,
                      activeTab === tabKey && styles.activeTabText,
                    ]}>
                    {tab}
                  </Typography>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          {showRightFade && (
            <LinearGradient
              colors={['rgba(249, 250, 251, 0)', 'rgba(249, 250, 251, 1)']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={[styles.fadeGradient, styles.fadeRight]}
            />
          )}
        </View>

        {/* Count */}
        <View style={styles.countContainer}>
          <Typography style={styles.countText}>
            {data?.shifts?.length || 0} {data?.shifts?.length === 1 ? 'Shift' : 'Shifts'}
          </Typography>
        </View>

        {/* Shift list */}
        {isLoading && page === 1 ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#FCA311" />
          </View>
        ) : !data?.shifts || data.shifts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather name="clock" size={64} color="#D1D5DB" />
            <Typography style={styles.emptyText}>
              No shifts found
            </Typography>
            <Typography style={styles.emptySubtext}>
              {activeTab === 'upcoming'
                ? 'You have no upcoming shifts'
                : activeTab === 'completed'
                ? 'You have no completed shifts'
                : 'No shifts match this filter'}
            </Typography>
          </View>
        ) : (
          <View style={styles.listContainer}>
            <View style={[styles.listContent, {paddingBottom: tabBarHeight + 16}]}>
              {data.shifts.map((item) => (
                <TouchableOpacity
                  key={item._id || item.shiftId}
                  onPress={() =>
                    navigation.navigate('SeekerShiftDetails', {
                      shiftId: item._id || item.shiftId,
                    })
                  }
                  activeOpacity={0.8}>
                  <ShiftCard
                    title={item.jobId?.jobTitle || 'N/A'}
                    name=""
                    date={
                      item.startDate
                        ? formatDate(item.startDate)
                        : 'N/A'
                    }
                    time={
                      item.startTime && item.endTime
                        ? `${item.startTime} - ${item.endTime}`
                        : item.startTime || 'N/A'
                    }
                    payment={`$${item.jobId?.jobAmount || 0}/${
                      item.jobId?.jobPaymentType || 'hour'
                    }`}
                    location={item.jobId?.jobWorkLocation || item.location || 'N/A'}
                    status={item.status || 'scheduled'}
                    shiftId={item._id || item.shiftId}
                  />
                </TouchableOpacity>
              ))}

              {/* Loading indicator */}
              {isFetching && page > 1 && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#FCA311" />
                  <Typography style={styles.loadingText}>Loading more...</Typography>
                </View>
              )}

              {/* End of list indicator */}
              {!data.hasMore && data.shifts.length > 0 && (
                <View style={styles.endContainer}>
                  <Typography style={styles.endText}>— End of list —</Typography>
                </View>
              )}
            </View>
          </View>
        )}
      </View>
      </ScrollView>
    </SeekerHeaderWrapper>
  );
};

export default SeekerShift;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  tabsWrapper: {
    position: 'relative',
    backgroundColor: '#F9FAFB',
    paddingVertical: 12,
    paddingHorizontal: Dimensions.get('window').width < 375 ? 12 : 16,
  },
  fadeGradient: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 20,
    zIndex: 1,
    pointerEvents: 'none',
  },
  fadeLeft: {
    left: 0,
  },
  fadeRight: {
    right: 0,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingBottom: 8,
    paddingRight: 8,
    gap: 8,
  },
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
  },
  activeTabButton: {
    backgroundColor: '#FCA311',
    borderColor: '#FCA311',
  },
  tabText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  countContainer: {
    paddingHorizontal: Dimensions.get('window').width < 375 ? 12 : 16,
    marginBottom: 12,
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
    paddingHorizontal: Dimensions.get('window').width < 375 ? 12 : 16,
    paddingTop: 8,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
