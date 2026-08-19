import React, {useMemo, useState, useEffect, useRef} from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Typography from '@/components/ui/Typography';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import CustomDropdown from '@/components/ui/CustomDropdown';
import Feather from 'react-native-vector-icons/Feather';
import {
  useFetchSeekersQuery,
  useLazyFetchSeekersQuery,
} from '@/services/seeker.service';
import {SeekerItem} from '@/types/seeker';
import {RootStackParamList} from '@/utils/intefaces';
import {useDispatch, useSelector} from 'react-redux';
import {nextPage, setPage} from '@/store/slices/pagination.slice';
import {selectCurrentPage} from '@/store/slices/pagination.selector';
import useOptions from '@/hooks/useOptions';
import {IndustryLabels} from '@/types/app';
import {ShiftStatus} from '@/types/shifts';
import {formatDate} from '@/utils/functions';

const GigSeekerManagement = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  const page = useSelector(selectCurrentPage);
  const {industryOptions} = useOptions();

  const [activeTab, setActiveTab] = useState<string>('all');
  const [industry, setIndustry] = useState<string>('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
  const [showRightFade, setShowRightFade] = useState(false);
  const [showLeftFade, setShowLeftFade] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Debounce search
  useEffect(() => {
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    debounceTimeout.current = setTimeout(() => {
      setDebouncedSearch(search);
      dispatch(setPage(1));
    }, 400);
    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [search, dispatch]);

  // Reset page when filters change
  useEffect(() => {
    dispatch(setPage(1));
  }, [activeTab, industry, dispatch]);

  const {data, isFetching, refetch} = useFetchSeekersQuery({
    page,
    limit: 10,
    search: debouncedSearch || undefined,
  });
  const [triggerFetch] = useLazyFetchSeekersQuery();

  const loadMore = () => {
    if (!isFetching && data?.hasMore) {
      dispatch(nextPage());
    }
  };

  // Filter seekers based on tab and industry
  const filteredSeekers = useMemo(() => {
    if (!data?.seekers) return [];

    return data.seekers.filter(item => {
      // Tab filter
      const matchesTab =
        activeTab === 'all' ||
        (activeTab === 'applied' &&
          item.applicationStatus?.toLowerCase() === 'applied') ||
        (activeTab === 'hired' &&
          (item.applicationStatus?.toLowerCase() === 'hired' ||
            item.shiftStatus === ShiftStatus.SCHEDULED ||
            item.shiftStatus === ShiftStatus.IN_PROGRESS)) ||
        (activeTab === 'completed' &&
          item.shiftStatus === ShiftStatus.COMPLETED) ||
        (activeTab === 'blocked' && item.applicationStatus?.toLowerCase() === 'blocked');

      // Industry filter
      const matchesIndustry =
        !industry ||
        item.jobIndustry?.toLowerCase() === industry.toLowerCase();

      return matchesTab && matchesIndustry;
    });
  }, [data?.seekers, activeTab, industry]);

  const getStatusLabel = (item: SeekerItem) => {
    if (item.shiftStatus === ShiftStatus.COMPLETED) {
      return 'Completed';
    }
    if (
      item.shiftStatus === ShiftStatus.SCHEDULED ||
      item.shiftStatus === ShiftStatus.IN_PROGRESS
    ) {
      return 'Confirmed';
    }
    if (item.applicationStatus?.toLowerCase() === 'applied') {
      return 'Incoming';
    }
    if (item.applicationStatus?.toLowerCase() === 'hired') {
      return 'Hired';
    }
    return item.applicationStatus || 'N/A';
  };

  const getStatusColor = (item: SeekerItem) => {
    if (item.shiftStatus === ShiftStatus.COMPLETED) {
      return {border: '#A9A9A9', text: '#A9A9A9'};
    }
    if (
      item.shiftStatus === ShiftStatus.SCHEDULED ||
      item.shiftStatus === ShiftStatus.IN_PROGRESS
    ) {
      return {border: '#49DA44', text: '#49DA44'};
    }
    if (item.applicationStatus?.toLowerCase() === 'applied') {
      return {border: '#FFA500', text: '#FFA500'};
    }
    return {border: '#666', text: '#666'};
  };

  const getStatusBadgeStyle = (item: SeekerItem) => {
    if (item.shiftStatus === ShiftStatus.COMPLETED) {
      return {backgroundColor: '#F3F4F6', color: '#6B7280'};
    }
    if (
      item.shiftStatus === ShiftStatus.SCHEDULED ||
      item.shiftStatus === ShiftStatus.IN_PROGRESS
    ) {
      return {backgroundColor: '#10B981', color: '#fff'};
    }
    if (item.applicationStatus?.toLowerCase() === 'applied') {
      return {backgroundColor: '#FEF3C7', color: '#D97706'};
    }
    if (item.applicationStatus?.toLowerCase() === 'hired') {
      return {backgroundColor: '#FFF7E6', color: '#D97706'};
    }
    return {backgroundColor: '#F3F4F6', color: '#6B7280'};
  };

  const renderCard = ({item}: {item: SeekerItem}) => {
    const statusLabel = getStatusLabel(item);
    const statusStyle = getStatusBadgeStyle(item);
    const shiftDateRange =
      item.shiftStartDate && item.shiftEndDate
        ? `${formatDate(item.shiftStartDate)} - ${formatDate(item.shiftEndDate)}`
        : item.shiftStartDate
        ? formatDate(item.shiftStartDate)
        : 'N/A';
    const shiftTime =
      item.shiftStartTime && item.shiftEndTime
        ? `${item.shiftStartTime} - ${item.shiftEndTime}`
        : item.shiftStartTime || 'N/A';

    return (
      <TouchableOpacity
        style={styles.seekerCard}
        onPress={() => {
          navigation.navigate('SeekerDetails', {
            seekerId: item.seekerId || '',
            applicationId: item.applicationId,
          });
        }}
        activeOpacity={0.8}>
        {/* Header Section */}
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderContent}>
            <View style={styles.avatar}>
              <Typography style={styles.avatarText}>
                {item.seekerName?.charAt(0)?.toUpperCase() || 'U'}
              </Typography>
            </View>
            <View style={styles.nameContainer}>
              <Typography style={styles.seekerName}>{item.seekerName || 'N/A'}</Typography>
              {item.rating && (
                <View style={styles.ratingContainer}>
                  <Feather name="star" size={14} color="#F59E0B" />
                  <Typography style={styles.ratingText}>
                    {item.rating.toFixed(1)}
                  </Typography>
                </View>
              )}
            </View>
          </View>
          <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor}]}>
            <Typography style={[styles.statusText, {color: statusStyle.color}]}>
              {statusLabel}
            </Typography>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details Section */}
        <View style={styles.detailsContainer}>
          {item.jobTitle && (
            <View style={styles.detailRow}>
              <View style={styles.detailIconContainer}>
                <Feather name="briefcase" size={16} color="#6B7280" />
              </View>
              <Typography style={styles.detailLabel}>Job:</Typography>
              <Typography style={styles.detailValue} numberOfLines={1}>
                {item.jobTitle}
              </Typography>
            </View>
          )}

          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="clock" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Time:</Typography>
            <Typography style={styles.detailValue}>{shiftTime}</Typography>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="calendar" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Date:</Typography>
            <Typography style={styles.detailValue}>{shiftDateRange}</Typography>
          </View>

          {item.jobWorkLocation && (
            <View style={styles.detailRow}>
              <View style={styles.detailIconContainer}>
                <Feather name="map-pin" size={16} color="#6B7280" />
              </View>
              <Typography style={styles.detailLabel}>Location:</Typography>
              <Typography style={styles.detailValue} numberOfLines={1}>
                {item.jobWorkLocation}
              </Typography>
            </View>
          )}

          {item.jobRequiredSkills && item.jobRequiredSkills.length > 0 && (
            <View style={styles.skillsSection}>
              <Typography style={styles.skillsLabel}>Skills:</Typography>
              <View style={styles.skillsContainer}>
                {item.jobRequiredSkills.slice(0, 3).map((skill, idx) => (
                  <View key={`${item.seekerId}-skill-${idx}-${skill}`} style={styles.skillTag}>
                    <Typography style={styles.skillText}>{skill}</Typography>
                  </View>
                ))}
                {item.jobRequiredSkills.length > 3 && (
                  <Typography style={styles.moreSkillsText}>
                    +{item.jobRequiredSkills.length - 3} more
                  </Typography>
                )}
              </View>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const industryFilterOptions = [
    {label: 'All Industries', value: ''},
    ...industryOptions,
  ];

  const screenWidth = Dimensions.get('window').width;
  const isSmallScreen = screenWidth < 375;

  return (
    <DrawerHeaderWrapper 
      headerTitle="Seeker Management" 
      leftIcon="users"
      disableScrollView={true}>
      <View style={styles.container}>
        <View style={styles.headerSection}>
          <Typography style={styles.heading}>Gig Seeker Listing</Typography>
          <Typography style={styles.subHeading}>
            Manage and view all gig seekers
          </Typography>
        </View>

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
              setShowRightFade(width > screenWidth - 32); // 32 is padding
            }}
            scrollEventThrottle={16}
            contentContainerStyle={styles.tabsContainer}>
            {[
              {key: 'all', label: 'All Seekers'},
              {key: 'applied', label: 'Applied'},
              {key: 'hired', label: 'Hired'},
              {key: 'completed', label: 'Completed'},
              {key: 'blocked', label: 'Blocked'},
            ].map(tab => (
              <TouchableOpacity
                key={tab.key}
                onPress={() => {
                  setActiveTab(tab.key);
                  dispatch(setPage(1));
                }}
                style={[
                  styles.tabButton,
                  activeTab === tab.key && styles.activeTabButton,
                ]}
                activeOpacity={0.7}>
                <Typography
                  style={[
                    styles.tabText,
                    activeTab === tab.key && styles.activeTabText,
                  ]}>
                  {tab.label}
                </Typography>
              </TouchableOpacity>
            ))}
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

        {/* Filter Section */}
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
                placeholder="All Industries"
                items={industryFilterOptions}
                value={industry}
                onValueChange={(value) => {
                  setIndustry(value);
                  dispatch(setPage(1));
                }}
                style={styles.filterDropdown}
              />
            </View>

            <View style={[
              styles.searchContainer,
              isSmallScreen && styles.searchContainerFullWidth
            ]}>
              <View style={styles.searchIconContainer}>
                <Feather name="search" size={18} color="#9CA3AF" />
              </View>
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

        {/* List */}
        <FlatList
          data={filteredSeekers}
          keyExtractor={(item, index) => 
            `${item.seekerId || 'seeker'}-${item.applicationId || 'app'}-${index}`
          }
          renderItem={renderCard}
          contentContainerStyle={[
            styles.listContent,
            {paddingBottom: tabBarHeight + 16},
          ]}
          onEndReached={data?.hasMore ? loadMore : undefined}
          onEndReachedThreshold={0.4}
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
                <Typography style={styles.loadingText}>Loading more...</Typography>
              </View>
            ) : !data?.hasMore && filteredSeekers.length > 0 ? (
              <View style={styles.endContainer}>
                <Typography style={styles.endText}>— End of list —</Typography>
              </View>
            ) : null
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Feather name="users" size={64} color="#D1D5DB" />
              <Typography style={styles.emptyText}>
                {search || industry || activeTab !== 'all'
                  ? 'No seekers found matching your filters'
                  : 'No seekers found'}
              </Typography>
              <Typography style={styles.emptySubtext}>
                {search || industry || activeTab !== 'all'
                  ? 'Try adjusting your search or filter criteria'
                  : 'Seekers will appear here when they apply'}
              </Typography>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </DrawerHeaderWrapper>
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
  tabsWrapper: {
    position: 'relative',
    marginBottom: 16,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingBottom: 16,
    paddingRight: 16,
  },
  tabButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginRight: 8,
  },
  fadeGradient: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 30,
    zIndex: 1,
    pointerEvents: 'none',
  },
  fadeLeft: {
    left: 0,
  },
  fadeRight: {
    right: 0,
  },
  activeTabButton: {
    backgroundColor: '#FCA311',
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
  filterDropdown: {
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
  listContent: {
    paddingTop: 8,
    paddingBottom: 20,
  },
  seekerCard: {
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
    marginBottom: 16,
  },
  cardHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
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
  nameContainer: {
    flex: 1,
  },
  seekerName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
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
    minWidth: 70,
  },
  detailValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
    flex: 1,
  },
  skillsSection: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  skillsLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  skillTag: {
    backgroundColor: '#FCA311',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  skillText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  moreSkillsText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
    fontStyle: 'italic',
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

export default GigSeekerManagement;
