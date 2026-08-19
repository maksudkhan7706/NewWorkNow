import React, {useState, useEffect, useMemo} from 'react';
import {
  Dimensions,
  StyleSheet,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {useFocusEffect} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import LineChart from 'react-native-simple-line-chart';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import {
  useGetSeekerEarningsQuery,
  useGetSeekerDashboardStatsQuery,
} from '@/services/dashboard.service';
import {SeekerEarning as SeekerEarningType} from '@/types/dashboard';
import {formatDate} from '@/utils/functions';
import dayjs from 'dayjs';

// Dummy data for fallback - using recent dates
const getDummyEarnings = (): SeekerEarningType[] => {
  const now = dayjs();
  return [
    {
      _id: '1',
      jobId: {_id: 'job1', jobTitle: 'Warehouse Assistant'},
      shiftId: {
        _id: 'shift1',
        startDate: now.subtract(6, 'days').format('YYYY-MM-DD'),
        endDate: now.subtract(6, 'days').format('YYYY-MM-DD'),
        startTime: '09:00',
        endTime: '17:00',
      },
      amount: 320.00,
      status: 'processed',
      createdAt: now.subtract(6, 'days').toISOString(),
    },
    {
      _id: '2',
      jobId: {_id: 'job2', jobTitle: 'Event Staff'},
      shiftId: {
        _id: 'shift2',
        startDate: now.subtract(4, 'days').format('YYYY-MM-DD'),
        endDate: now.subtract(4, 'days').format('YYYY-MM-DD'),
        startTime: '10:00',
        endTime: '18:00',
      },
      amount: 280.50,
      status: 'pending',
      createdAt: now.subtract(4, 'days').toISOString(),
    },
    {
      _id: '3',
      jobId: {_id: 'job3', jobTitle: 'Delivery Driver'},
      shiftId: {
        _id: 'shift3',
        startDate: now.subtract(3, 'days').format('YYYY-MM-DD'),
        endDate: now.subtract(3, 'days').format('YYYY-MM-DD'),
        startTime: '08:00',
        endTime: '16:00',
      },
      amount: 240.00,
      status: 'processed',
      createdAt: now.subtract(3, 'days').toISOString(),
    },
    {
      _id: '4',
      jobId: {_id: 'job1', jobTitle: 'Warehouse Assistant'},
      shiftId: {
        _id: 'shift4',
        startDate: now.subtract(2, 'days').format('YYYY-MM-DD'),
        endDate: now.subtract(2, 'days').format('YYYY-MM-DD'),
        startTime: '09:00',
        endTime: '17:00',
      },
      amount: 320.00,
      status: 'pending',
      createdAt: now.subtract(2, 'days').toISOString(),
    },
    {
      _id: '5',
      jobId: {_id: 'job4', jobTitle: 'Retail Associate'},
      shiftId: {
        _id: 'shift5',
        startDate: now.subtract(1, 'day').format('YYYY-MM-DD'),
        endDate: now.subtract(1, 'day').format('YYYY-MM-DD'),
        startTime: '10:00',
        endTime: '18:00',
      },
      amount: 295.75,
      status: 'processed',
      createdAt: now.subtract(1, 'day').toISOString(),
    },
    {
      _id: '6',
      jobId: {_id: 'job5', jobTitle: 'Customer Service'},
      shiftId: {
        _id: 'shift6',
        startDate: now.format('YYYY-MM-DD'),
        endDate: now.format('YYYY-MM-DD'),
        startTime: '09:00',
        endTime: '17:00',
      },
      amount: 350.00,
      status: 'processed',
      createdAt: now.toISOString(),
    },
  ];
};

const SeekerEarning = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const [activeTab, setActiveTab] = useState<'All-Time' | 'Monthly' | 'Weekly'>('All-Time');
  const [page, setPage] = useState(1);

  // Get dashboard stats for summary
  const {data: stats} = useGetSeekerDashboardStatsQuery();

  // Get earnings list
  const {data, isLoading, refetch, isFetching} = useGetSeekerEarningsQuery({
    page,
    limit: 10,
  });

  const [refreshing, setRefreshing] = useState(false);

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

  // Calculate filtered earnings based on tab
  // Use dummy data if API data is not available
  const earningsData = data?.earnings && data.earnings.length > 0 ? data.earnings : getDummyEarnings();
  
  const filteredEarnings = useMemo(() => {
    if (!earningsData || earningsData.length === 0) return [];
    
    const now = dayjs();
    const filtered = earningsData.filter(earning => {
      const earningDate = dayjs(earning.createdAt);
      
      if (activeTab === 'Weekly') {
        return earningDate.isAfter(now.subtract(1, 'week'));
      } else if (activeTab === 'Monthly') {
        return earningDate.isAfter(now.subtract(1, 'month'));
      }
      return true; // All-Time
    });
    
    return filtered;
  }, [earningsData, activeTab]);

  // Calculate totals
  const totals = useMemo(() => {
    const total = filteredEarnings.reduce((sum, earning) => sum + (earning.amount || 0), 0);
    const processed = filteredEarnings
      .filter(e => e.status?.toLowerCase() === 'processed')
      .reduce((sum, earning) => sum + (earning.amount || 0), 0);
    const pending = filteredEarnings
      .filter(e => e.status?.toLowerCase() === 'pending')
      .reduce((sum, earning) => sum + (earning.amount || 0), 0);
    
    return {total, processed, pending};
  }, [filteredEarnings]);

  // Prepare chart data
  const chartData = useMemo(() => {
    if (!filteredEarnings || filteredEarnings.length === 0) {
      return [];
    }

    // Group earnings by month/week/day based on activeTab
    const grouped: Array<{date: dayjs.Dayjs; label: string; value: number}> = [];
    
    filteredEarnings.forEach(earning => {
      if (!earning.createdAt) return;
      
      const date = dayjs(earning.createdAt);
      if (!date.isValid()) return;
      
      let label: string;
      let groupDate: dayjs.Dayjs;
      
      if (activeTab === 'Weekly') {
        // Group by day of week
        groupDate = date.startOf('day');
        label = date.format('ddd'); // Day name (Mon, Tue, etc.)
      } else if (activeTab === 'Monthly') {
        // Group by day
        groupDate = date.startOf('day');
        label = date.format('MMM DD'); // Month Day
      } else {
        // Group by month
        groupDate = date.startOf('month');
        label = date.format('MMM YYYY'); // Month name with year
      }
      
      const existing = grouped.find(g => {
        if (activeTab === 'All-Time') {
          return g.date.isSame(groupDate, 'month');
        } else if (activeTab === 'Monthly') {
          return g.date.isSame(groupDate, 'day');
        } else {
          return g.date.isSame(groupDate, 'day');
        }
      });
      
      if (existing) {
        existing.value += earning.amount || 0;
      } else {
        grouped.push({date: groupDate, label, value: earning.amount || 0});
      }
    });

    // Sort by date
    grouped.sort((a, b) => a.date.valueOf() - b.date.valueOf());

    // Ensure we have at least 2 data points for the chart to render properly
    if (grouped.length === 0) {
      return [];
    }

    // If only one data point, duplicate it to make the chart visible
    if (grouped.length === 1) {
      const single = grouped[0];
      return [
        {label: single.label, value: single.value},
        {label: single.label, value: single.value},
      ];
    }

    // Limit to last 7 data points for better visualization
    const limited = grouped.slice(-7);
    
    // Return with just label and value
    return limited.map(item => ({label: item.label, value: item.value}));
  }, [filteredEarnings, activeTab]);

  const getStatusBadgeStyle = (status: string) => {
    const statusLower = status?.toLowerCase();
    if (statusLower === 'processed' || statusLower === 'completed') {
      return {backgroundColor: '#ECFDF5', color: '#059669'};
    }
    if (statusLower === 'pending') {
      return {backgroundColor: '#FFF7E6', color: '#D97706'};
    }
    return {backgroundColor: '#F3F4F6', color: '#374151'};
  };

  const renderEarningCard = ({item}: {item: SeekerEarningType}) => {
    const statusStyle = getStatusBadgeStyle(item.status);

    return (
      <View style={styles.earningCard}>
        {/* Header */}
        <View style={styles.cardHeader}>
          <View style={styles.jobIconContainer}>
            <Feather name="dollar-sign" size={20} color="#FCA311" />
          </View>
          <View style={styles.cardContent}>
            <Typography style={styles.jobTitle} numberOfLines={2}>
              {item.jobId?.jobTitle || 'N/A'}
            </Typography>
            <View
              style={[
                styles.statusBadge,
                {backgroundColor: statusStyle.backgroundColor},
              ]}>
              <Typography style={[styles.statusText, {color: statusStyle.color}]}>
                {item.status?.charAt(0).toUpperCase() + item.status?.slice(1) || 'N/A'}
              </Typography>
            </View>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="calendar" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Date:</Typography>
            <Typography style={styles.detailValue}>
              {item.shiftId?.startDate
                ? dayjs(item.shiftId.startDate).format('MMM DD, YYYY')
                : item.shiftId?.endDate
                ? dayjs(item.shiftId.endDate).format('MMM DD, YYYY')
                : 'N/A'}
            </Typography>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="clock" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Time:</Typography>
            <Typography style={styles.detailValue}>
              {item.shiftId?.startTime && item.shiftId?.endTime
                ? `${item.shiftId.startTime} - ${item.shiftId.endTime}`
                : item.shiftId?.startTime || 'N/A'}
            </Typography>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="dollar-sign" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Amount:</Typography>
            <Typography style={styles.amountValue}>
              ${item.amount?.toLocaleString() || '0'}
            </Typography>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SeekerHeaderWrapper 
      headerTitle="Earnings" 
      leftIcon="dollar-sign"
      disableScrollView={true}>
      <View style={styles.container}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <Typography style={styles.heading}>My Earnings</Typography>
          <Typography style={styles.subHeading}>
            Track your earnings and payment history
          </Typography>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIconContainer, styles.summaryIconPurple]}>
              <Feather name="dollar-sign" size={24} color="#8B5CF6" />
            </View>
            <Typography style={styles.summaryLabel}>Total Earnings</Typography>
            <Typography style={styles.summaryValue} numberOfLines={1} adjustsFontSizeToFit>
              ${totals.total.toLocaleString()}
            </Typography>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIconContainer, styles.summaryIconGreen]}>
              <Feather name="check-circle" size={24} color="#10B981" />
            </View>
            <Typography style={styles.summaryLabel}>Processed</Typography>
            <Typography style={styles.summaryValue} numberOfLines={1} adjustsFontSizeToFit>
              ${totals.processed.toLocaleString()}
            </Typography>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIconContainer, styles.summaryIconOrange]}>
              <Feather name="clock" size={24} color="#FCA311" />
            </View>
            <Typography style={styles.summaryLabel}>Pending</Typography>
            <Typography style={styles.summaryValue} numberOfLines={1} adjustsFontSizeToFit>
              ${totals.pending.toLocaleString()}
            </Typography>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {(['All-Time', 'Monthly', 'Weekly'] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => {
                setActiveTab(tab);
                setPage(1);
              }}
              style={[
                styles.tabButton,
                activeTab === tab && styles.activeTabButton,
              ]}
              activeOpacity={0.7}>
              <Typography
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}>
                {tab}
              </Typography>
            </TouchableOpacity>
          ))}
        </View>

        {/* Chart */}
        {chartData.length > 0 && (
          <View style={styles.chartContainer}>
            <View style={styles.chartHeader}>
              <Typography style={styles.chartTitle}>Earnings Trend</Typography>
            </View>
            <View style={styles.chartWrapper}>
              <LineChart
                lines={[
                  {
                    data: chartData.map((item, idx) => ({
                      y: item.value,
                      x: idx,
                      extraData: {
                        formattedValue: `$${item.value.toLocaleString()}`,
                        formattedTime: item.label,
                      },
                    })),
                    activePointConfig: {
                      color: '#FCA311',
                      showVerticalLine: true,
                    },
                    lineColor: '#FCA311',
                    lineWidth: 3,
                    curve: 'cardinal',
                    activePointComponent: (point) => {
                      return (
                        <View style={styles.pointerContainer}>
                          <Typography style={styles.pointerValue}>
                            {point?.extraData?.formattedValue}
                          </Typography>
                          <Typography style={styles.pointerTime}>
                            {point?.extraData?.formattedTime}
                          </Typography>
                        </View>
                      );
                    },
                  },
                ]}
                backgroundColor="transparent"
                height={200}
                width={Dimensions.get('window').width - 64}
              />
            </View>
          </View>
        )}

        {/* Count */}
        <View style={styles.countContainer}>
          <Typography style={styles.countText}>
            {filteredEarnings.length} {filteredEarnings.length === 1 ? 'Earning' : 'Earnings'}
          </Typography>
        </View>

        {/* Earnings List */}
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#FCA311" />
          </View>
        ) : filteredEarnings.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Feather name="dollar-sign" size={64} color="#D1D5DB" />
            <Typography style={styles.emptyText}>
              No earnings found
            </Typography>
            <Typography style={styles.emptySubtext}>
              {activeTab !== 'All-Time'
                ? 'Try changing the time filter'
                : 'Your earnings will appear here once you complete shifts'}
            </Typography>
          </View>
        ) : (
          <FlatList
            data={filteredEarnings}
            keyExtractor={item => item._id}
            renderItem={renderEarningCard}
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
            onEndReached={() => {
              if (data?.hasMore && !isFetching) {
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
              ) : !data?.hasMore && filteredEarnings.length > 0 ? (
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

export default SeekerEarning;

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
  summaryContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  summaryCard: {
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
  summaryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryIconPurple: {
    backgroundColor: '#F3E8FF',
  },
  summaryIconGreen: {
    backgroundColor: '#ECFDF5',
  },
  summaryIconOrange: {
    backgroundColor: '#FFF7E6',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    flexShrink: 1,
    minWidth: 0,
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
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
  earningCard: {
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
    marginBottom: 6,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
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
  detailLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginRight: 8,
    minWidth: 60,
  },
  detailValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
    flex: 1,
  },
  amountValue: {
    fontSize: 18,
    color: '#FCA311',
    fontWeight: '700',
    flex: 1,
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
  chartContainer: {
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
  chartHeader: {
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: 0.3,
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointerContainer: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  pointerValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  pointerTime: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
});
