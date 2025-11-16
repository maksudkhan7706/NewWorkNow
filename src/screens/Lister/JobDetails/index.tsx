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
import {useNavigation, useRoute} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';
import CustomButton from '@/components/ui/CustomButton';
import InfoRow from '@/components/ui/InfoRow';
import {
  useGetJobDetailsQuery,
  useUpdateJobStatusMutation,
  useCloseJobMutation,
} from '@/services/job.service';
import {JobStatus, JobStatusColor} from '@/types/job';
import {formatDate} from '@/utils/functions';
import {IndustryLabels} from '@/types/app';
import {JobTypeLabels} from '@/types/app';

type RouteParams = {
  jobId: string;
};

const JobDetails: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {jobId} = (route.params as RouteParams) || {};

  const {data: job, isLoading, refetch} = useGetJobDetailsQuery(jobId, {
    skip: !jobId,
  });
  const [updateJobStatus, {isLoading: isUpdating}] =
    useUpdateJobStatusMutation();
  const [closeJob, {isLoading: isClosing}] = useCloseJobMutation();
  const closeJobDialog = useConfirmationDialog();

  useEffect(() => {
    navigation.setOptions({
      title: 'Job Details',
      headerShown: true,
    });
  }, [navigation]);

  const handleStatusChange = async (newStatus: JobStatus) => {
    try {
      await updateJobStatus({jobId, status: newStatus}).unwrap();
      showSuccessToast('Job status updated successfully');
      refetch();
    } catch (error: any) {
      showErrorToast('Failed to update job status', error);
    }
  };

  const handleCloseJob = async () => {
    closeJobDialog.showConfirmation({
      title: 'Close Job',
      message: 'Are you sure you want to close this job?',
      confirmText: 'Close',
      cancelText: 'Cancel',
      variant: 'danger',
      icon: 'x-circle',
      onConfirm: async () => {
        try {
          await closeJob(jobId).unwrap();
          showSuccessToast('Job closed successfully');
          refetch();
        } catch (error: any) {
          showErrorToast('Failed to close job', error);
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

  if (!job) {
    return (
      <View style={styles.centerContainer}>
        <Typography>Job not found</Typography>
      </View>
    );
  }

  const getStatusBadgeStyle = (status: string) => {
    const statusUpper = status.toUpperCase();
    
    if (statusUpper === JobStatus.ACTIVE) {
      return {backgroundColor: '#ECFDF5', borderColor: '#10B981', color: '#059669'};
    } else if (statusUpper === JobStatus.ONGOING) {
      return {backgroundColor: '#FFF7E6', borderColor: '#FCA311', color: '#D97706'};
    } else if (statusUpper === JobStatus.CLOSED || statusUpper === JobStatus.CANCELLED) {
      return {backgroundColor: '#FEF2F2', borderColor: '#EF4444', color: '#DC2626'};
    }
    return {backgroundColor: '#F3F4F6', borderColor: '#9CA3AF', color: '#6B7280'};
  };

  const statusStyle = getStatusBadgeStyle(job.status);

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
              <Feather name="briefcase" size={24} color="#FCA311" />
            </View>
            <View style={styles.titleContainer}>
              <Typography style={styles.title}>{job.jobTitle || 'N/A'}</Typography>
              <Typography style={styles.jobId}>Job ID: #{job.jobId || 'N/A'}</Typography>
            </View>
          </View>
          <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor, borderColor: statusStyle.borderColor}]}>
            <Typography style={[styles.statusText, {color: statusStyle.color}]}>
              {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
            </Typography>
          </View>
        </View>

        {/* Job Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="info" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Job Information</Typography>
          </View>
          <View style={styles.sectionContent}>
            <InfoRow label="Job Type" value={JobTypeLabels[job.jobType as keyof typeof JobTypeLabels] || job.jobType} />
            <InfoRow label="Industry" value={IndustryLabels[job.industry as keyof typeof IndustryLabels] || job.industry} />
            <InfoRow label="Work Location" value={job.workLocation} />
            <InfoRow label="Positions" value={job.positions?.toString() || 'N/A'} />
            <InfoRow label="Posted On" value={formatDate(job.createdAt)} />
            {job.updatedAt && (
              <InfoRow label="Last Updated" value={formatDate(job.updatedAt)} />
            )}
          </View>
        </View>

        {/* Schedule Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="calendar" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Schedule</Typography>
          </View>
          <View style={styles.sectionContent}>
            <InfoRow label="Shift Starts" value={formatDate(job.shiftStartsAt)} />
            <InfoRow label="Shift Ends" value={formatDate(job.shiftEndsAt)} />
            {job.preferredShift && (
              <InfoRow label="Preferred Shift" value={job.preferredShift} />
            )}
          </View>
        </View>

        {/* Compensation */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="dollar-sign" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Compensation</Typography>
          </View>
          <View style={styles.sectionContent}>
            <InfoRow
              label="Amount"
              value={`$${job.amount.toLocaleString()}`}
            />
            <InfoRow
              label="Payment Type"
              value={job.paymentType === 'hourly' ? 'Hourly' : 'Contractual'}
            />
          </View>
        </View>

        {/* Requirements */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="check-circle" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Requirements</Typography>
          </View>
          <View style={styles.sectionContent}>
            <InfoRow label="Experience Level" value={job.experienceLevel} />
            <InfoRow label="Education" value={job.education} />
            {job.requiredSkills && job.requiredSkills.length > 0 && (
              <View style={styles.skillsContainer}>
                <Typography style={styles.skillsLabel}>Required Skills</Typography>
                <View style={styles.skillsList}>
                  {job.requiredSkills.map((skill, index) => (
                    <View key={index} style={styles.skillTag}>
                      <Typography style={styles.skillText}>{skill}</Typography>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Description */}
        {job.description && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="file-text" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>Description</Typography>
            </View>
            <View style={styles.sectionContent}>
              <Typography style={styles.description}>{job.description}</Typography>
            </View>
          </View>
        )}

        {/* Settings */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="settings" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Settings</Typography>
          </View>
          <View style={styles.sectionContent}>
            <InfoRow
              label="Smart Recommendations"
              value={job.enableSmartRecommendations ? 'Enabled' : 'Disabled'}
            />
            <InfoRow
              label="Auto Shortlist"
              value={job.autoShortlistCandidates ? 'Enabled' : 'Disabled'}
            />
            {job.matchScore !== undefined && (
              <InfoRow label="Match Score" value={`${job.matchScore}%`} />
            )}
          </View>
        </View>

        {/* Action Buttons */}
        {(() => {
          if (!job.status) {
            return null;
          }
          
          const statusLower = job.status.toLowerCase();
          const isClosed = statusLower === JobStatus.CLOSED || statusLower === JobStatus.CANCELLED;
          
          if (isClosed) {
            return null; // Don't show Edit or Close buttons for closed/cancelled jobs
          }
          
          return (
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={[styles.editButton, {marginRight: 12}]}
                onPress={() => {
                  navigation.navigate('UpdateJob', {jobId: job._id});
                }}
                activeOpacity={0.8}>
                <Feather name="edit-2" size={18} color="#fff" />
                <Typography style={styles.editButtonText}>Edit Job</Typography>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleCloseJob}
                activeOpacity={0.8}
                disabled={isClosing}>
                {isClosing ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Feather name="x-circle" size={18} color="#fff" />
                    <Typography style={styles.closeButtonText}>Close Job</Typography>
                  </>
                )}
              </TouchableOpacity>
            </View>
          );
        })()}
      </View>
    </ScrollView>
      <ConfirmationDialog
        visible={closeJobDialog.visible}
        onClose={closeJobDialog.hideConfirmation}
        onConfirm={closeJobDialog.handleConfirm}
        title={closeJobDialog.options?.title || ''}
        message={closeJobDialog.options?.message || ''}
        confirmText={closeJobDialog.options?.confirmText}
        cancelText={closeJobDialog.options?.cancelText}
        variant={closeJobDialog.options?.variant}
        icon={closeJobDialog.options?.icon}
        loading={closeJobDialog.loading}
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
  jobId: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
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
  skillsContainer: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  skillsLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 12,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  skillTag: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  skillText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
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
  editButton: {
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
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  closeButton: {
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
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default JobDetails;

