import React from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';

interface ShiftCardProps {
  title: string;
  name: string;
  date: string;
  time: string;
  payment: string;
  location: string;
  status?: string;
  shiftId?: string;
}

const getStatusBadgeStyle = (status: string) => {
  const statusLower = status.toLowerCase();
  if (statusLower === 'completed') {
    return {backgroundColor: '#F3F4F6', color: '#6B7280'};
  }
  if (statusLower === 'in_progress' || statusLower === 'scheduled') {
    return {backgroundColor: '#10B981', color: '#fff'};
  }
  if (statusLower === 'cancelled' || statusLower === 'missed') {
    return {backgroundColor: '#FEF2F2', color: '#DC2626'};
  }
  return {backgroundColor: '#FFF7E6', color: '#D97706'};
};

const ShiftCard: React.FC<ShiftCardProps> = ({
  title,
  date,
  time,
  payment,
  location,
  status = 'scheduled',
}) => {
  const statusStyle = getStatusBadgeStyle(status);

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.shiftIconContainer}>
          <Feather name="clock" size={20} color="#FCA311" />
        </View>
        <View style={styles.titleContainer}>
          <Typography style={styles.title} numberOfLines={2}>
            {title}
          </Typography>
        </View>
        <View
          style={[
            styles.statusBadge,
            {backgroundColor: statusStyle.backgroundColor},
          ]}>
          <Typography style={[styles.statusText, {color: statusStyle.color}]}>
            {status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ')}
          </Typography>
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
          <Typography style={styles.detailValue}>{date}</Typography>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailIconContainer}>
            <Feather name="clock" size={16} color="#6B7280" />
          </View>
          <Typography style={styles.detailLabel}>Time:</Typography>
          <Typography style={styles.detailValue}>{time}</Typography>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailIconContainer}>
            <Feather name="dollar-sign" size={16} color="#6B7280" />
          </View>
          <Typography style={styles.detailLabel}>Pay:</Typography>
          <Typography style={styles.detailValue}>{payment}</Typography>
        </View>

        <View style={styles.detailRow}>
          <View style={styles.detailIconContainer}>
            <Feather name="map-pin" size={16} color="#6B7280" />
          </View>
          <Typography style={styles.detailLabel}>Location:</Typography>
          <Typography style={styles.detailValue} numberOfLines={1}>
            {location}
          </Typography>
        </View>
      </View>
    </View>
  );
};

export default ShiftCard;

const styles = StyleSheet.create({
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
  shiftIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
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
    minWidth: 70,
  },
  detailValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
    flex: 1,
  },
});
