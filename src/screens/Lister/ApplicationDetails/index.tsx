import React, {useEffect, useState} from 'react';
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
import {useNavigation, useRoute} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';
import CustomButton from '@/components/ui/CustomButton';
import InfoRow from '@/components/ui/InfoRow';
import {
  useGetApplicationDetailsQuery,
  useApproveApplicationMutation,
  useRejectApplicationMutation,
  useHireApplicationMutation,
} from '@/services/application.service';
import {ApplicationStatus} from '@/types/application';
import {formatDate} from '@/utils/functions';

type RouteParams = {
  applicationId: string;
};

const ApplicationDetails: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {applicationId} = (route.params as RouteParams) || {};

  const {data: application, isLoading, refetch} =
    useGetApplicationDetailsQuery(applicationId, {
      skip: !applicationId,
    });
  const [approveApplication, {isLoading: isApproving}] =
    useApproveApplicationMutation();
  const [rejectApplication, {isLoading: isRejecting}] =
    useRejectApplicationMutation();
  const [hireApplication, {isLoading: isHiring}] = useHireApplicationMutation();
  const rejectDialog = useConfirmationDialog();
  const hireDialog = useConfirmationDialog();

  useEffect(() => {
    navigation.setOptions({
      title: 'Application Details',
      headerShown: true,
    });
  }, [navigation]);

  const handleApprove = async () => {
    try {
      await approveApplication(applicationId).unwrap();
      showSuccessToast('Application approved successfully');
      refetch();
    } catch (error: any) {
      showErrorToast('Failed to approve application', error);
    }
  };

  const handleReject = () => {
    rejectDialog.showConfirmation({
      title: 'Reject Application',
      message: 'Are you sure you want to reject this application?',
      confirmText: 'Reject',
      cancelText: 'Cancel',
      variant: 'danger',
      icon: 'x-circle',
      onConfirm: async () => {
        try {
          await rejectApplication(applicationId).unwrap();
          showSuccessToast('Application rejected');
          refetch();
        } catch (error: any) {
          showErrorToast('Failed to reject application', error);
        }
      },
    });
  };

  const handleHire = () => {
    hireDialog.showConfirmation({
      title: 'Hire Applicant',
      message: 'Are you sure you want to hire this applicant?',
      confirmText: 'Hire',
      cancelText: 'Cancel',
      variant: 'info',
      icon: 'user-check',
      onConfirm: async () => {
        try {
          await hireApplication(applicationId).unwrap();
          showSuccessToast('Applicant hired successfully');
          refetch();
        } catch (error: any) {
          showErrorToast('Failed to hire applicant', error);
        }
      },
    });
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FCA311" />
      </View>
    );
  }

  if (!application) {
    return (
      <View style={styles.centerContainer}>
        <Typography>Application not found</Typography>
      </View>
    );
  }

  const getStatusBadgeStyle = (status: string) => {
    const statusUpper = status.toUpperCase();
    
    if (statusUpper === ApplicationStatus.HIRED) {
      return {backgroundColor: '#ECFDF5', color: '#059669'};
    } else if (statusUpper === ApplicationStatus.SHORTLISTED) {
      return {backgroundColor: '#FEF3C7', color: '#D97706'};
    } else if (statusUpper === ApplicationStatus.REJECTED) {
      return {backgroundColor: '#FEF2F2', color: '#DC2626'};
    } else if (statusUpper === ApplicationStatus.COMPLETED) {
      return {backgroundColor: '#F3F4F6', color: '#6B7280'};
    }
    return {backgroundColor: '#FEF3C7', color: '#D97706'};
  };

  const statusStyle = getStatusBadgeStyle(application.status);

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
            <View style={styles.jobIconContainer}>
              <Feather name="file-text" size={24} color="#FCA311" />
            </View>
            <View style={styles.titleContainer}>
              <Typography style={styles.title}>{application.jobTitle || 'N/A'}</Typography>
              <Typography style={styles.applicationId}>
                Application ID: {application.appId || application.applicationId || 'N/A'}
              </Typography>
            </View>
          </View>
          <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor}]}>
            <Typography style={[styles.statusText, {color: statusStyle.color}]}>
              {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
            </Typography>
          </View>
        </View>

        {/* Applicant Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="user" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Applicant Information</Typography>
          </View>
          <View style={styles.sectionContent}>
            <InfoRow label="Name" value={application.applicantName} />
            <InfoRow label="Email" value={application.applicantEmail} />
            <InfoRow label="Applied On" value={formatDate(application.appliedAt)} />
          </View>
        </View>

        {/* Job Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="briefcase" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Job Information</Typography>
          </View>
          <View style={styles.sectionContent}>
            <InfoRow label="Job Title" value={application.jobTitle || 'N/A'} />
            {application.workLocation && (
              <InfoRow label="Location" value={application.workLocation} />
            )}
            {application.amount && (
              <InfoRow label="Amount" value={`$${application.amount.toLocaleString()}`} />
            )}
            {application.shiftStartsAt && (
              <InfoRow label="Shift Starts" value={formatDate(application.shiftStartsAt)} />
            )}
            {application.shiftEndsAt && (
              <InfoRow label="Shift Ends" value={formatDate(application.shiftEndsAt)} />
            )}
            {application.jobStatus && (
              <InfoRow label="Job Status" value={application.jobStatus} />
            )}
          </View>
        </View>

        {/* Cover Letter */}
        {application.coverLetter && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="mail" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>Cover Letter</Typography>
            </View>
            <View style={styles.sectionContent}>
              <Typography style={styles.description}>
                {application.coverLetter}
              </Typography>
            </View>
          </View>
        )}

        {/* Description */}
        {application.jobDescription && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="file-text" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>Job Description</Typography>
            </View>
            <View style={styles.sectionContent}>
              <Typography style={styles.description}>
                {application.jobDescription}
              </Typography>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        {application.status !== ApplicationStatus.HIRED &&
          application.status !== ApplicationStatus.REJECTED && (
            <View style={styles.actionsContainer}>
              {application.status === ApplicationStatus.APPLIED && (
                <>
                  <TouchableOpacity
                    style={styles.approveButton}
                    onPress={handleApprove}
                    activeOpacity={0.8}
                    disabled={isApproving}>
                    {isApproving ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Feather name="check-circle" size={18} color="#fff" />
                        <Typography style={styles.approveButtonText}>Approve</Typography>
                      </>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.rejectButton}
                    onPress={handleReject}
                    activeOpacity={0.8}
                    disabled={isRejecting}>
                    {isRejecting ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Feather name="x-circle" size={18} color="#fff" />
                        <Typography style={styles.rejectButtonText}>Reject</Typography>
                      </>
                    )}
                  </TouchableOpacity>
                </>
              )}
              {application.status === ApplicationStatus.SHORTLISTED && (
                <TouchableOpacity
                  style={styles.hireButton}
                  onPress={handleHire}
                  activeOpacity={0.8}
                  disabled={isHiring}>
                  {isHiring ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Feather name="user-check" size={18} color="#fff" />
                      <Typography style={styles.hireButtonText}>Hire</Typography>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}
      </View>
    </ScrollView>
      <ConfirmationDialog
        visible={rejectDialog.visible}
        onClose={rejectDialog.hideConfirmation}
        onConfirm={rejectDialog.handleConfirm}
        title={rejectDialog.options?.title || ''}
        message={rejectDialog.options?.message || ''}
        confirmText={rejectDialog.options?.confirmText}
        cancelText={rejectDialog.options?.cancelText}
        variant={rejectDialog.options?.variant}
        icon={rejectDialog.options?.icon}
        loading={rejectDialog.loading}
      />
      <ConfirmationDialog
        visible={hireDialog.visible}
        onClose={hireDialog.hideConfirmation}
        onConfirm={hireDialog.handleConfirm}
        title={hireDialog.options?.title || ''}
        message={hireDialog.options?.message || ''}
        confirmText={hireDialog.options?.confirmText}
        cancelText={hireDialog.options?.cancelText}
        variant={hireDialog.options?.variant}
        icon={hireDialog.options?.icon}
        loading={hireDialog.loading}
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
  jobIconContainer: {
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
  applicationId: {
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
  description: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    fontWeight: '400',
  },
  actionsContainer: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 16,
  },
  approveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginRight: 12,
    shadowColor: '#10B981',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  approveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    shadowColor: '#EF4444',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  rejectButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  hireButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCA311',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  hireButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default ApplicationDetails;

