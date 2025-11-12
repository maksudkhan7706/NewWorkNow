import React, {useEffect} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import Typography from '@/components/ui/Typography';
import CustomButton from '@/components/ui/CustomButton';
import {
  useGetShiftDetailsQuery,
  useGetShiftAssignmentsQuery,
  useUpdateShiftMutation,
} from '@/services/shifts.service';
import {ShiftStatus} from '@/types/shifts';
import {formatDate} from '@/utils/functions';

type RouteParams = {
  shiftId: string;
};

const ShiftDetails: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {shiftId} = (route.params as RouteParams) || {};

  const {data: shift, isLoading, refetch} = useGetShiftDetailsQuery(shiftId, {
    skip: !shiftId,
  });
  const {data: assignments} = useGetShiftAssignmentsQuery(shiftId, {
    skip: !shiftId,
  });
  const [updateShift, {isLoading: isUpdating}] = useUpdateShiftMutation();

  useEffect(() => {
    navigation.setOptions({
      title: 'Shift Details',
      headerShown: true,
    });
  }, [navigation]);

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FCA311" />
      </View>
    );
  }

  if (!shift) {
    return (
      <View style={styles.centerContainer}>
        <Typography>Shift not found</Typography>
      </View>
    );
  }

  const assignees = Array.isArray(shift.assignees)
    ? shift.assignees.filter(a => typeof a === 'object')
    : [];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        {/* Header Section */}
        <View style={styles.header}>
          <Typography style={styles.title}>
            {shift.jobId?.jobTitle || 'Shift Details'}
          </Typography>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  shift.status === ShiftStatus.COMPLETED
                    ? '#4CAF50'
                    : shift.status === ShiftStatus.IN_PROGRESS
                    ? '#FF9800'
                    : shift.status === ShiftStatus.CANCELLED
                    ? '#F44336'
                    : '#2196F3',
              },
            ]}>
            <Typography style={styles.statusText}>
              {shift.status.toUpperCase()}
            </Typography>
          </View>
        </View>

        {/* Shift Information */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Shift Information</Typography>
          <InfoRow label="Start Date" value={formatDate(shift.startDate)} />
          <InfoRow label="End Date" value={formatDate(shift.endDate)} />
          <InfoRow label="Start Time" value={shift.startTime} />
          <InfoRow label="End Time" value={shift.endTime} />
          {shift.location && <InfoRow label="Location" value={shift.location} />}
          {shift.notes && (
            <View style={styles.notesContainer}>
              <Typography style={styles.label}>Notes:</Typography>
              <Typography style={styles.notes}>{shift.notes}</Typography>
            </View>
          )}
        </View>

        {/* Job Information */}
        {shift.jobId && (
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>Job Information</Typography>
            <InfoRow label="Job Title" value={shift.jobId.jobTitle} />
            <InfoRow label="Work Location" value={shift.jobId.workLocation} />
            <InfoRow
              label="Amount"
              value={`$${shift.jobId.amount.toLocaleString()}`}
            />
            <InfoRow
              label="Payment Type"
              value={shift.jobId.paymentType === 'hourly' ? 'Hourly' : 'Contractual'}
            />
          </View>
        )}

        {/* Assignees */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>
            Assigned Workers ({assignees.length})
          </Typography>
          {assignees.length > 0 ? (
            assignees.map((assignee: any, index: number) => (
              <View key={index} style={styles.assigneeCard}>
                <Typography style={styles.assigneeName}>
                  {assignee.first_name} {assignee.last_name}
                </Typography>
                {assignee.email && (
                  <Typography style={styles.assigneeEmail}>{assignee.email}</Typography>
                )}
              </View>
            ))
          ) : (
            <Typography style={styles.noAssignees}>
              No workers assigned yet
            </Typography>
          )}
        </View>

        {/* Assignments Details */}
        {assignments && assignments.length > 0 && (
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>Assignment Details</Typography>
            {assignments.map((assignment: any) => (
              <View key={assignment._id} style={styles.assignmentCard}>
                <InfoRow
                  label="Worker"
                  value={`${assignment.workerId.first_name} ${assignment.workerId.last_name}`}
                />
                {assignment.checkInTime && (
                  <InfoRow
                    label="Check In"
                    value={formatDate(assignment.checkInTime)}
                  />
                )}
                {assignment.checkOutTime && (
                  <InfoRow
                    label="Check Out"
                    value={formatDate(assignment.checkOutTime)}
                  />
                )}
                {assignment.hoursWorked !== undefined && (
                  <InfoRow
                    label="Hours Worked"
                    value={`${assignment.hoursWorked} hours`}
                  />
                )}
                {assignment.rating && (
                  <InfoRow label="Rating" value={`${assignment.rating}/5`} />
                )}
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const InfoRow: React.FC<{label: string; value: string}> = ({label, value}) => (
  <View style={styles.infoRow}>
    <Typography style={styles.label}>{label}:</Typography>
    <Typography style={styles.value}>{value}</Typography>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#15443F',
    marginBottom: 12,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#15443F',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  label: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  value: {
    fontSize: 14,
    color: '#333',
    fontWeight: '400',
    flex: 1,
    textAlign: 'right',
  },
  notesContainer: {
    marginTop: 8,
  },
  notes: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginTop: 4,
  },
  assigneeCard: {
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  assigneeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  assigneeEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  noAssignees: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  assignmentCard: {
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
});

export default ShiftDetails;

