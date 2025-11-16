import React, {useEffect} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import {showSuccessToast, showErrorToast} from '@/utils/toast';
import ConfirmationDialog from '@/components/ui/ConfirmationDialog';
import {useConfirmationDialog} from '@/hooks/useConfirmationDialog';
import {useNavigation, useRoute, NavigationProp} from '@react-navigation/native';
import {RootStackParamList} from '@/utils/intefaces';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';
import InfoRow from '@/components/ui/InfoRow';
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
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute();
  const {shiftId} = (route.params as RouteParams) || {};

  const {data: shift, isLoading, refetch} = useGetShiftDetailsQuery(shiftId, {
    skip: !shiftId,
  });
  const {data: assignments} = useGetShiftAssignmentsQuery(shiftId, {
    skip: !shiftId,
  });
  const [updateShift, {isLoading: isUpdating}] = useUpdateShiftMutation();
  const cancelShiftDialog = useConfirmationDialog();
  const markCompletedDialog = useConfirmationDialog();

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
    }
    return {backgroundColor: '#FEF3C7', color: '#D97706'};
  };

  const statusStyle = getStatusBadgeStyle(shift.status);

  const canEdit = shift.status !== ShiftStatus.CANCELLED && shift.status !== ShiftStatus.COMPLETED;
  const canCancel = shift.status !== ShiftStatus.CANCELLED && shift.status !== ShiftStatus.COMPLETED;
  const canMarkCompleted = shift.status === ShiftStatus.IN_PROGRESS || shift.status === ShiftStatus.SCHEDULED;

  const handleEdit = () => {
    navigation.navigate('UpdateShift', {shiftId: shift._id});
  };

  const handleCancel = () => {
    cancelShiftDialog.showConfirmation({
      title: 'Cancel Shift',
      message: 'Are you sure you want to cancel this shift?',
      confirmText: 'Yes, Cancel',
      cancelText: 'No',
      variant: 'danger',
      icon: 'x-circle',
      onConfirm: async () => {
        try {
          await updateShift({
            shiftId: shift._id,
            payload: {status: ShiftStatus.CANCELLED},
          }).unwrap();
          showSuccessToast('Shift cancelled successfully');
          refetch();
        } catch (error: any) {
          showErrorToast('Failed to cancel shift', error);
        }
      },
    });
  };

  const handleMarkCompleted = () => {
    markCompletedDialog.showConfirmation({
      title: 'Mark as Completed',
      message: 'Are you sure you want to mark this shift as completed?',
      confirmText: 'Yes, Mark Completed',
      cancelText: 'No',
      variant: 'info',
      icon: 'check-circle',
      onConfirm: async () => {
        try {
          await updateShift({
            shiftId: shift._id,
            payload: {status: ShiftStatus.COMPLETED},
          }).unwrap();
          showSuccessToast('Shift marked as completed');
          refetch();
        } catch (error: any) {
          showErrorToast('Failed to mark shift as completed', error);
        }
      },
    });
  };

  return (
    <>
      <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        {/* Header Section */}
        <View style={styles.headerCard}>
          <View style={styles.headerContent}>
            <View style={styles.shiftIconContainer}>
              <Feather name="clock" size={24} color="#FCA311" />
            </View>
            <View style={styles.titleContainer}>
              <Typography style={styles.title}>
                {shift.jobId?.jobTitle || 'Shift Details'}
              </Typography>
              <Typography style={styles.shiftId}>
                Shift ID: {shift._id || 'N/A'}
              </Typography>
            </View>
          </View>
          <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor}]}>
            <Typography style={[styles.statusText, {color: statusStyle.color}]}>
              {shift.status.charAt(0).toUpperCase() + shift.status.slice(1).replace(/_/g, ' ')}
            </Typography>
          </View>
        </View>

        {/* Shift Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="calendar" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Shift Information</Typography>
          </View>
          <View style={styles.sectionContent}>
            <InfoRow label="Start Date" value={formatDate(shift.startDate)} />
            <InfoRow label="End Date" value={formatDate(shift.endDate)} />
            <InfoRow label="Start Time" value={shift.startTime || 'N/A'} />
            <InfoRow label="End Time" value={shift.endTime || 'N/A'} />
            {shift.location && <InfoRow label="Location" value={shift.location} />}
            {shift.notes && (
              <View style={styles.notesContainer}>
                <Typography style={styles.notesLabel}>Notes:</Typography>
                <Typography style={styles.notes}>{shift.notes}</Typography>
              </View>
            )}
          </View>
        </View>

        {/* Job Information */}
        {shift.jobId && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="briefcase" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>Job Information</Typography>
            </View>
            <View style={styles.sectionContent}>
              <InfoRow label="Job Title" value={shift.jobId.jobTitle || 'N/A'} />
              <InfoRow label="Work Location" value={shift.jobId.workLocation || 'N/A'} />
              {shift.jobId.amount && (
                <InfoRow
                  label="Amount"
                  value={`$${shift.jobId.amount.toLocaleString()}`}
                />
              )}
              {shift.jobId.paymentType && (
                <InfoRow
                  label="Payment Type"
                  value={shift.jobId.paymentType === 'hourly' ? 'Hourly' : 'Contractual'}
                />
              )}
            </View>
          </View>
        )}

        {/* Assignees */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="users" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>
              Assigned Workers ({assignees.length})
            </Typography>
          </View>
          <View style={styles.sectionContent}>
            {assignees.length > 0 ? (
              assignees.map((assignee: any, index: number) => (
                <View key={index} style={styles.assigneeCard}>
                  <View style={styles.assigneeHeader}>
                    <View style={styles.assigneeAvatar}>
                      <Typography style={styles.assigneeAvatarText}>
                        {assignee.first_name?.charAt(0)?.toUpperCase() || 'U'}
                      </Typography>
                    </View>
                    <View style={styles.assigneeInfo}>
                      <Typography style={styles.assigneeName}>
                        {assignee.first_name} {assignee.last_name}
                      </Typography>
                      {assignee.email && (
                        <Typography style={styles.assigneeEmail}>{assignee.email}</Typography>
                      )}
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyAssignees}>
                <Feather name="user-x" size={32} color="#D1D5DB" />
                <Typography style={styles.noAssignees}>
                  No workers assigned yet
                </Typography>
              </View>
            )}
          </View>
        </View>

        {/* Assignments Details */}
        {assignments && assignments.length > 0 && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="clipboard" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>Assignment Details</Typography>
            </View>
            <View style={styles.sectionContent}>
              {assignments.map((assignment: any) => (
                <View key={assignment._id} style={styles.assignmentCard}>
                  <InfoRow
                    label="Worker"
                    value={`${assignment.workerId?.first_name || ''} ${assignment.workerId?.last_name || ''}`.trim() || 'N/A'}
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
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          {canEdit && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={handleEdit}
              activeOpacity={0.8}
              disabled={isUpdating}>
              {isUpdating ? (
                <ActivityIndicator size="small" color="#FCA311" />
              ) : (
                <>
                  <Feather name="edit-2" size={18} color="#FCA311" />
                  <Typography style={styles.editButtonText}>Edit Shift</Typography>
                </>
              )}
            </TouchableOpacity>
          )}
          {canCancel && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              activeOpacity={0.8}
              disabled={isUpdating}>
              {isUpdating ? (
                <ActivityIndicator size="small" color="#EF4444" />
              ) : (
                <>
                  <Feather name="x-circle" size={18} color="#EF4444" />
                  <Typography style={styles.cancelButtonText}>Cancel Shift</Typography>
                </>
              )}
            </TouchableOpacity>
          )}
          {canMarkCompleted && (
            <TouchableOpacity
              style={styles.completeButton}
              onPress={handleMarkCompleted}
              activeOpacity={0.8}
              disabled={isUpdating}>
              {isUpdating ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Feather name="check-circle" size={18} color="#fff" />
                  <Typography style={styles.completeButtonText}>Mark as Completed</Typography>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </ScrollView>
      <ConfirmationDialog
        visible={cancelShiftDialog.visible}
        onClose={cancelShiftDialog.hideConfirmation}
        onConfirm={cancelShiftDialog.handleConfirm}
        title={cancelShiftDialog.options?.title || ''}
        message={cancelShiftDialog.options?.message || ''}
        confirmText={cancelShiftDialog.options?.confirmText}
        cancelText={cancelShiftDialog.options?.cancelText}
        variant={cancelShiftDialog.options?.variant}
        icon={cancelShiftDialog.options?.icon}
        loading={cancelShiftDialog.loading}
      />
      <ConfirmationDialog
        visible={markCompletedDialog.visible}
        onClose={markCompletedDialog.hideConfirmation}
        onConfirm={markCompletedDialog.handleConfirm}
        title={markCompletedDialog.options?.title || ''}
        message={markCompletedDialog.options?.message || ''}
        confirmText={markCompletedDialog.options?.confirmText}
        cancelText={markCompletedDialog.options?.cancelText}
        variant={markCompletedDialog.options?.variant}
        icon={markCompletedDialog.options?.icon}
        loading={markCompletedDialog.loading}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollContent: {
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: Dimensions.get('window').width < 375 ? 12 : 16,
  },
  headerCard: {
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
  headerContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  shiftIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
    lineHeight: 32,
  },
  shiftId: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sectionIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: 0.3,
  },
  sectionContent: {
    paddingTop: 4,
  },
  notesContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  notesLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
  },
  notes: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    fontWeight: '400',
  },
  assigneeCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  assigneeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assigneeAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FCA311',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  assigneeAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  assigneeInfo: {
    flex: 1,
  },
  assigneeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  assigneeEmail: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
  },
  emptyAssignees: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  noAssignees: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 12,
    fontWeight: '500',
  },
  assignmentCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginBottom: 16,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginRight: 12,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#FCA311',
    minWidth: 140,
  },
  editButtonText: {
    color: '#FCA311',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginRight: 12,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#EF4444',
    minWidth: 140,
  },
  cancelButtonText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 12,
    shadowColor: '#10B981',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    minWidth: 180,
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ShiftDetails;

