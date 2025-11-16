import React, {useState, useMemo} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import CustomDropdown from '@/components/ui/CustomDropdown';
import {formatDate} from '@/utils/functions';
import dayjs from 'dayjs';

// Dummy data
const DUMMY_PAYMENTS = [
  {
    _id: '1',
    paymentId: 'PAY-001',
    seekerId: 'seeker1',
    seekerName: 'John Smith',
    jobId: 'job1',
    jobTitle: 'Warehouse Assistant',
    shiftId: 'shift1',
    amount: 450.00,
    status: 'processed',
    paymentMethod: 'Bank Transfer',
    processedAt: '2024-01-15T10:30:00Z',
    createdAt: '2024-01-10T08:00:00Z',
  },
  {
    _id: '2',
    paymentId: 'PAY-002',
    seekerId: 'seeker2',
    seekerName: 'Sarah Johnson',
    jobId: 'job2',
    jobTitle: 'Event Staff',
    shiftId: 'shift2',
    amount: 320.50,
    status: 'pending',
    paymentMethod: 'Bank Transfer',
    processedAt: null,
    createdAt: '2024-01-18T09:15:00Z',
  },
  {
    _id: '3',
    paymentId: 'PAY-003',
    seekerId: 'seeker3',
    seekerName: 'Michael Brown',
    jobId: 'job3',
    jobTitle: 'Delivery Driver',
    shiftId: 'shift3',
    amount: 280.00,
    status: 'processed',
    paymentMethod: 'PayPal',
    processedAt: '2024-01-12T14:20:00Z',
    createdAt: '2024-01-08T11:00:00Z',
  },
  {
    _id: '4',
    paymentId: 'PAY-004',
    seekerId: 'seeker4',
    seekerName: 'Emily Davis',
    jobId: 'job1',
    jobTitle: 'Warehouse Assistant',
    shiftId: 'shift4',
    amount: 450.00,
    status: 'pending',
    paymentMethod: 'Bank Transfer',
    processedAt: null,
    createdAt: '2024-01-20T07:45:00Z',
  },
  {
    _id: '5',
    paymentId: 'PAY-005',
    seekerId: 'seeker5',
    seekerName: 'David Wilson',
    jobId: 'job4',
    jobTitle: 'Retail Associate',
    shiftId: 'shift5',
    amount: 375.75,
    status: 'processed',
    paymentMethod: 'Bank Transfer',
    processedAt: '2024-01-14T16:00:00Z',
    createdAt: '2024-01-11T10:30:00Z',
  },
  {
    _id: '6',
    paymentId: 'PAY-006',
    seekerId: 'seeker6',
    seekerName: 'Lisa Anderson',
    jobId: 'job2',
    jobTitle: 'Event Staff',
    shiftId: 'shift6',
    amount: 295.00,
    status: 'processed',
    paymentMethod: 'PayPal',
    processedAt: '2024-01-13T12:15:00Z',
    createdAt: '2024-01-09T15:20:00Z',
  },
];

const PaymentsScreen = () => {
  const navigation = useNavigation();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<string>('All-time');
  const [refreshing, setRefreshing] = useState(false);

  const statusOptions = [
    {label: 'All', value: 'all'},
    {label: 'Pending', value: 'pending'},
    {label: 'Processed', value: 'processed'},
  ];

  const timeOptions = [
    {label: 'All-time', value: 'All-time'},
    {label: 'This Week', value: 'This Week'},
    {label: 'This Month', value: 'This Month'},
  ];

  // Filter payments
  const filteredPayments = useMemo(() => {
    let filtered = [...DUMMY_PAYMENTS];

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(p => p.status === statusFilter);
    }

    // Filter by time
    const now = dayjs();
    filtered = filtered.filter(payment => {
      const paymentDate = dayjs(payment.createdAt);
      if (timeFilter === 'This Week') {
        return paymentDate.isAfter(now.subtract(1, 'week'));
      } else if (timeFilter === 'This Month') {
        return paymentDate.isAfter(now.subtract(1, 'month'));
      }
      return true; // All-time
    });

    // Sort by date (newest first)
    return filtered.sort((a, b) => 
      dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf()
    );
  }, [statusFilter, timeFilter]);

  // Calculate totals
  const totals = useMemo(() => {
    const total = filteredPayments.reduce((sum, p) => sum + p.amount, 0);
    const processed = filteredPayments
      .filter(p => p.status === 'processed')
      .reduce((sum, p) => sum + p.amount, 0);
    const pending = filteredPayments
      .filter(p => p.status === 'pending')
      .reduce((sum, p) => sum + p.amount, 0);

    return {total, processed, pending, count: filteredPayments.length};
  }, [filteredPayments]);

  const handleRefresh = () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const getStatusBadgeStyle = (status: string) => {
    if (status === 'processed') {
      return {backgroundColor: '#ECFDF5', color: '#059669'};
    }
    return {backgroundColor: '#FEF3C7', color: '#D97706'};
  };

  const renderPaymentCard = (payment: typeof DUMMY_PAYMENTS[0]) => {
    const statusStyle = getStatusBadgeStyle(payment.status);

    return (
      <View key={payment._id} style={styles.paymentCard}>
        <View style={styles.paymentCardHeader}>
          <View style={styles.paymentInfo}>
            <View style={styles.paymentIconContainer}>
              <Feather name="user" size={20} color="#FCA311" />
            </View>
            <View style={styles.paymentDetails}>
              <Typography style={styles.seekerName}>{payment.seekerName}</Typography>
              <Typography style={styles.jobTitle}>{payment.jobTitle}</Typography>
            </View>
          </View>
          <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor}]}>
            <Typography style={[styles.statusText, {color: statusStyle.color}]}>
              {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
            </Typography>
          </View>
        </View>

        <View style={styles.paymentDivider} />

        <View style={styles.paymentDetailsContainer}>
          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="dollar-sign" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Amount:</Typography>
            <Typography style={styles.detailValue}>${payment.amount.toFixed(2)}</Typography>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="credit-card" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Method:</Typography>
            <Typography style={styles.detailValue}>{payment.paymentMethod}</Typography>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="calendar" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>
              {payment.status === 'processed' ? 'Processed:' : 'Created:'}
            </Typography>
            <Typography style={styles.detailValue}>
              {formatDate(payment.processedAt || payment.createdAt)}
            </Typography>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIconContainer}>
              <Feather name="hash" size={16} color="#6B7280" />
            </View>
            <Typography style={styles.detailLabel}>Payment ID:</Typography>
            <Typography style={styles.detailValue}>{payment.paymentId}</Typography>
          </View>
        </View>
      </View>
    );
  };

  return (
    <DrawerHeaderWrapper headerTitle="Payments" leftIcon="credit-card" showBackButton={true}>
      <View style={styles.container}>
        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={[styles.summaryCard, {marginRight: 12}]}>
            <View style={[styles.summaryIconContainer, styles.summaryIconYellow]}>
              <Feather name="clock" size={20} color="#F59E0B" />
            </View>
            <Typography style={styles.summaryLabel}>Pending</Typography>
            <Typography style={styles.summaryValue}>
              ${totals.pending.toFixed(2)}
            </Typography>
            <Typography style={styles.summaryCount}>
              {filteredPayments.filter(p => p.status === 'pending').length} payments
            </Typography>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIconContainer, styles.summaryIconGreen]}>
              <Feather name="check-circle" size={20} color="#10B981" />
            </View>
            <Typography style={styles.summaryLabel}>Processed</Typography>
            <Typography style={styles.summaryValue}>
              ${totals.processed.toFixed(2)}
            </Typography>
            <Typography style={styles.summaryCount}>
              {filteredPayments.filter(p => p.status === 'processed').length} payments
            </Typography>
          </View>
        </View>

        {/* Total Card */}
        <View style={styles.totalCard}>
          <View style={styles.totalCardContent}>
            <View style={[styles.totalIconContainer, styles.totalIconOrange]}>
              <Feather name="dollar-sign" size={24} color="#FCA311" />
            </View>
            <View style={styles.totalInfo}>
              <Typography style={styles.totalLabel}>Total Payments</Typography>
              <Typography style={styles.totalValue}>
                ${totals.total.toFixed(2)}
              </Typography>
              <Typography style={styles.totalCount}>
                {totals.count} {totals.count === 1 ? 'payment' : 'payments'}
              </Typography>
            </View>
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <View style={styles.filterRow}>
            <View style={styles.filterItem}>
              <Typography style={styles.filterLabel}>Status</Typography>
              <CustomDropdown
                placeholder="All"
                items={statusOptions}
                value={statusFilter}
                onValueChange={setStatusFilter}
                style={styles.filterDropdown}
              />
            </View>
            <View style={styles.filterItem}>
              <Typography style={styles.filterLabel}>Time Period</Typography>
              <CustomDropdown
                placeholder="All-time"
                items={timeOptions}
                value={timeFilter}
                onValueChange={setTimeFilter}
                style={styles.filterDropdown}
              />
            </View>
          </View>
        </View>

        {/* Payment List */}
        <ScrollView
          style={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#FCA311']}
              tintColor="#FCA311"
            />
          }>
          {filteredPayments.length > 0 ? (
            <View style={styles.paymentsList}>
              {filteredPayments.map(renderPaymentCard)}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Feather name="dollar-sign" size={64} color="#D1D5DB" />
              <Typography style={styles.emptyText}>No payments found</Typography>
              <Typography style={styles.emptySubtext}>
                Payments will appear here when you process worker payments
              </Typography>
            </View>
          )}
        </ScrollView>
      </View>
    </DrawerHeaderWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
    paddingBottom: 100,
  },
  summaryContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryIconYellow: {
    backgroundColor: '#FEF3C7',
  },
  summaryIconGreen: {
    backgroundColor: '#D1FAE5',
  },
  summaryLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 6,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  summaryCount: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  totalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  totalCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  totalIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  totalIconOrange: {
    backgroundColor: '#FFF7E6',
  },
  totalInfo: {
    flex: 1,
  },
  totalLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  totalCount: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  filtersContainer: {
    marginBottom: 20,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
  },
  filterItem: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
  },
  filterDropdown: {
    marginBottom: 0,
  },
  listContainer: {
    flex: 1,
  },
  paymentsList: {
    gap: 12,
  },
  paymentCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 12,
  },
  paymentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  paymentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  paymentDetails: {
    flex: 1,
  },
  seekerName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  jobTitle: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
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
  paymentDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 16,
  },
  paymentDetailsContainer: {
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
    minWidth: 80,
  },
  detailValue: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '600',
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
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

export default PaymentsScreen;

