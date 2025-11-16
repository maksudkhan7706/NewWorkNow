import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
  Dimensions,
} from 'react-native';
import {showSuccessToast, showErrorToast} from '@/utils/toast';
import ConfirmationDialog from '@/components/ui/ConfirmationDialog';
import {useConfirmationDialog} from '@/hooks/useConfirmationDialog';
import {useNavigation, useRoute} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import dayjs from 'dayjs';

import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import InfoRow from '@/components/ui/InfoRow';

import {
  useGetSeekerShiftDetailsQuery,
  useCancelSeekerShiftMutation,
  useGetSeekerShiftEmployerContactQuery,
} from '@/services/shifts.service';
import {formatDate} from '@/utils/functions';

type RouteParams = {
  shiftId: string;
};

const SeekerShiftDetails: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {shiftId} = (route.params as RouteParams) || {};

  const {data: shift, isLoading, refetch} = useGetSeekerShiftDetailsQuery(
    shiftId || '',
    {skip: !shiftId},
  );
  const [cancelShift, {isLoading: isCancelling}] =
    useCancelSeekerShiftMutation();
  const cancelShiftDialog = useConfirmationDialog();
  const [showContact, setShowContact] = useState(false);
  const {data: employerContact} = useGetSeekerShiftEmployerContactQuery(
    shiftId || '',
    {skip: !shiftId || !showContact},
  );

  const handleCancelShift = () => {
    cancelShiftDialog.showConfirmation({
      title: 'Cancel Shift',
      message: 'Are you sure you want to cancel this shift? This action cannot be undone.',
      confirmText: 'Yes',
      cancelText: 'No',
      variant: 'danger',
      icon: 'x-circle',
      onConfirm: async () => {
        try {
          await cancelShift(shiftId).unwrap();
          showSuccessToast('Shift cancelled successfully');
          refetch();
        } catch (error: any) {
          showErrorToast('Failed to cancel shift', error);
        }
      },
    });
  };

  const handleGetEmployerContact = () => {
    setShowContact(!showContact);
  };

  const formatStatus = (status: string) => {
    return status
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getStatusBadgeStyle = (status: string) => {
    const statusLower = status?.toLowerCase();
    if (statusLower === 'completed') {
      return {backgroundColor: '#ECFDF5', borderColor: '#10B981', color: '#059669'};
    }
    if (statusLower === 'in_progress' || statusLower === 'scheduled') {
      return {backgroundColor: '#EFF6FF', borderColor: '#2563EB', color: '#1D4ED8'};
    }
    if (statusLower === 'cancelled' || statusLower === 'missed') {
      return {backgroundColor: '#FEF2F2', borderColor: '#EF4444', color: '#DC2626'};
    }
    return {backgroundColor: '#F3F4F6', borderColor: '#9CA3AF', color: '#6B7280'};
  };

  const isApplication = (shift as any)?.isApplication === true;
  const canCancel =
    !isApplication &&
    (shift?.status === 'scheduled' || shift?.status === 'in_progress');

  if (isLoading) {
    return (
      <SeekerHeaderWrapper headerTitle="Shift Details" leftIcon="clock" showBackButton={true}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FCA311" />
        </View>
      </SeekerHeaderWrapper>
    );
  }

  if (!shift) {
    return (
      <SeekerHeaderWrapper headerTitle="Shift Details" leftIcon="clock" showBackButton={true}>
        <View style={styles.centerContainer}>
          <Feather name="alert-circle" size={64} color="#D1D5DB" />
          <Typography style={styles.errorText}>Shift not found</Typography>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}>
            <Feather name="arrow-left" size={18} color="#FCA311" />
            <Typography style={styles.backButtonText}>Back to Shifts</Typography>
          </TouchableOpacity>
        </View>
      </SeekerHeaderWrapper>
    );
  }

  const job = shift.jobId as any;
  const statusStyle = getStatusBadgeStyle(shift.status);
  const isCompleted = shift.status?.toLowerCase() === 'completed';
  const listerUserId = (job as any)?.createdBy?._id || (job as any)?.createdBy || (shift as any)?.job_provider;
  const listerName = (job as any)?.createdBy?.first_name 
    ? `${(job as any).createdBy.first_name} ${(job as any).createdBy.last_name || ''}`.trim()
    : undefined;

  return (
    <>
      <SeekerHeaderWrapper headerTitle="Shift Details">
      <ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Header Card */}
          <View style={styles.headerCard}>
            <View style={styles.shiftIconContainer}>
              <Feather name="clock" size={28} color="#FCA311" />
            </View>
            <View style={styles.titleContainer}>
              <Typography style={styles.title}>
                {job?.jobTitle || 'Shift Details'}
              </Typography>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: statusStyle.backgroundColor,
                    borderColor: statusStyle.borderColor,
                  },
                ]}>
                <Typography style={[styles.statusText, {color: statusStyle.color}]}>
                  {formatStatus(shift.status)}
                </Typography>
              </View>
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
              {shift.startDate && (
                <InfoRow
                  label={isApplication ? 'Expected Start Date' : 'Start Date'}
                  value={dayjs(shift.startDate).format('MMM DD, YYYY')}
                />
              )}

              {shift.endDate && (
                <InfoRow
                  label={isApplication ? 'Expected End Date' : 'End Date'}
                  value={dayjs(shift.endDate).format('MMM DD, YYYY')}
                />
              )}

              {shift.startTime && (
                <InfoRow label="Start Time" value={shift.startTime} />
              )}

              {shift.endTime && (
                <InfoRow label="End Time" value={shift.endTime} />
              )}

              {isApplication && (shift as any)?.applicationStatus && (
                <InfoRow
                  label="Application Status"
                  value={(shift as any).applicationStatus
                    .charAt(0)
                    .toUpperCase() +
                    (shift as any).applicationStatus.slice(1)}
                />
              )}

              {shift.location && (
                <InfoRow label="Location" value={shift.location} />
              )}

              {job?.amount && (
                <InfoRow
                  label="Pay Rate"
                  value={`$${job.amount}/${job.paymentType || 'hour'}`}
                />
              )}

              {job?.workLocation && (
                <InfoRow label="Work Location" value={job.workLocation} />
              )}
            </View>
          </View>

          {/* Notes */}
          {shift.notes && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconContainer}>
                  <Feather name="file-text" size={20} color="#FCA311" />
                </View>
                <Typography style={styles.sectionTitle}>Notes</Typography>
              </View>
              <View style={styles.sectionContent}>
                <Typography style={styles.notesText}>{shift.notes}</Typography>
              </View>
            </View>
          )}

          {/* Job Description */}
          {job?.description && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconContainer}>
                  <Feather name="briefcase" size={20} color="#FCA311" />
                </View>
                <Typography style={styles.sectionTitle}>Job Description</Typography>
              </View>
              <View style={styles.sectionContent}>
                <Typography style={styles.descriptionText}>
                  {job.description}
                </Typography>
              </View>
            </View>
          )}

          {/* Employer Contact Section */}
          {showContact && employerContact && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconContainer}>
                  <Feather name="user" size={20} color="#FCA311" />
                </View>
                <Typography style={styles.sectionTitle}>Employer Contact</Typography>
              </View>
              <View style={styles.sectionContent}>
                {employerContact.name && (
                  <InfoRow label="Name" value={employerContact.name} />
                )}
                {employerContact.email && (
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`mailto:${employerContact.email}`)}
                    activeOpacity={0.7}>
                    <View style={styles.infoRowContainer}>
                      <Typography style={styles.infoRowLabel}>Email:</Typography>
                      <Typography style={styles.linkText}>
                        {employerContact.email}
                      </Typography>
                    </View>
                  </TouchableOpacity>
                )}
                {employerContact.phone && (
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`tel:${employerContact.phone}`)}
                    activeOpacity={0.7}>
                    <View style={styles.infoRowContainer}>
                      <Typography style={styles.infoRowLabel}>Phone:</Typography>
                      <Typography style={styles.linkText}>
                        {employerContact.phone}
                      </Typography>
                    </View>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.8}>
              <Feather name="arrow-left" size={18} color="#6B7280" />
              <Typography style={styles.actionButtonText}>Back to Shifts</Typography>
            </TouchableOpacity>

            {job?._id && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => {
                  const nav = navigation as any;
                  nav.navigate('SeekerJobDetails', {jobId: job._id});
                }}
                activeOpacity={0.8}>
                <Feather name="briefcase" size={18} color="#FCA311" />
                <Typography style={[styles.actionButtonText, styles.primaryText]}>
                  View Job Details
                </Typography>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleGetEmployerContact}
              activeOpacity={0.8}>
              <Feather
                name={showContact ? 'eye-off' : 'eye'}
                size={18}
                color="#FCA311"
              />
              <Typography style={[styles.actionButtonText, styles.primaryText]}>
                {showContact ? 'Hide Contact' : 'Get Employer Contact'}
              </Typography>
            </TouchableOpacity>

            {isCompleted && listerUserId && (
              <TouchableOpacity
                style={[styles.actionButton, styles.rateButton]}
                onPress={() => {
                  (navigation as any).navigate('ReviewRating', {
                    userId: listerUserId,
                    userName: listerName,
                    userRole: 'Gig Lister',
                    shiftId: shift._id || shift.shiftId,
                    jobId: job?._id,
                  });
                }}
                activeOpacity={0.8}>
                <Feather name="star" size={18} color="#FCA311" />
                <Typography style={[styles.actionButtonText, styles.rateText]}>
                  Rate Lister
                </Typography>
              </TouchableOpacity>
            )}

            {canCancel && (
              <TouchableOpacity
                style={[styles.actionButton, styles.cancelButton]}
                onPress={handleCancelShift}
                activeOpacity={0.8}
                disabled={isCancelling}>
                {isCancelling ? (
                  <ActivityIndicator size="small" color="#EF4444" />
                ) : (
                  <>
                    <Feather name="x-circle" size={18} color="#EF4444" />
                    <Typography style={[styles.actionButtonText, styles.cancelText]}>
                      Cancel Shift
                    </Typography>
                  </>
                )}
              </TouchableOpacity>
            )}

            {isApplication && (
              <View style={styles.infoBox}>
                <View style={styles.infoIconContainer}>
                  <Feather name="info" size={18} color="#FCA311" />
                </View>
                <Typography style={styles.infoText}>
                  This is an application. You'll be notified when you're assigned to a
                  shift.
                </Typography>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SeekerHeaderWrapper>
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
  content: {
    padding: Dimensions.get('window').width < 375 ? 12 : 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 24,
  },
  headerCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  shiftIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  statusText: {
    fontSize: 12,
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
  notesText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    fontWeight: '400',
  },
  descriptionText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    fontWeight: '400',
  },
  linkText: {
    color: '#FCA311',
    textDecorationLine: 'underline',
  },
  actionsContainer: {
    marginTop: 8,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#fff',
    gap: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  primaryText: {
    color: '#FCA311',
  },
  cancelButton: {
    borderColor: '#EF4444',
  },
  cancelText: {
    color: '#EF4444',
  },
  rateButton: {
    borderColor: '#FCA311',
    backgroundColor: '#FFF7E6',
  },
  rateText: {
    color: '#FCA311',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    backgroundColor: '#FFF7E6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    gap: 12,
  },
  infoIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FCA311',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#D97706',
    lineHeight: 20,
    fontWeight: '500',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA311',
    gap: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FCA311',
  },
  infoRowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  infoRowLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    flex: 1,
  },
});

export default SeekerShiftDetails;

