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
import InfoRow from '@/components/ui/InfoRow';
import {useGetJobDetailsQuery} from '@/services/job.service';
import {useLazyGetMatchScoreQuery} from '@/services/matching.service';
import {useApplyForJobMutation} from '@/services/application.service';
import {useGetSeekerApplicationsQuery} from '@/services/dashboard.service';
import {formatDate} from '@/utils/functions';
import {IndustryLabels, JobTypeLabels} from '@/types/app';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';

type RouteParams = {
  jobId: string;
};

const SeekerJobDetails: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {jobId} = (route.params as RouteParams) || {};

  const {data: job, isLoading, refetch} = useGetJobDetailsQuery(jobId, {
    skip: !jobId,
  });
  const [getMatchScore, {data: matchScoreData}] = useLazyGetMatchScoreQuery();
  const [applyForJob, {isLoading: isApplying}] = useApplyForJobMutation();
  const applyDialog = useConfirmationDialog();
  const [matchScore, setMatchScore] = useState<number | null>(null);
  
  // Check if user has already applied for this job
  const {data: applicationsData, refetch: refetchApplications} = useGetSeekerApplicationsQuery({
    page: 1,
    limit: 100,
  }, {
    skip: !jobId,
  });
  
  const hasApplied = applicationsData?.applications?.some((app: any) => {
    const appJobId = typeof app.jobId === 'object' ? app.jobId?._id : app.jobId;
    return appJobId === jobId || appJobId?.toString() === jobId;
  });

  useEffect(() => {
    if (jobId) {
      getMatchScore(jobId);
    }
  }, [jobId, getMatchScore]);

  useEffect(() => {
    if (matchScoreData) {
      setMatchScore(matchScoreData.percentage);
    }
  }, [matchScoreData]);

  const handleApply = async () => {
    applyDialog.showConfirmation({
      title: 'Apply for Job',
      message: 'Are you sure you want to apply for this job?',
      confirmText: 'Apply',
      cancelText: 'Cancel',
      variant: 'info',
      icon: 'send',
      onConfirm: async () => {
        try {
          await applyForJob(jobId).unwrap();
          showSuccessToast('Application submitted successfully!');
          refetch();
          refetchApplications(); // Refetch applications to update hasApplied status
        } catch (error: any) {
          showErrorToast('Failed to apply for job', error);
        }
      },
    });
  };

  if (isLoading) {
    return (
      <SeekerHeaderWrapper headerTitle="Job Details" leftIcon="briefcase" showBackButton={true}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FCA311" />
        </View>
      </SeekerHeaderWrapper>
    );
  }

  if (!job) {
    return (
      <SeekerHeaderWrapper headerTitle="Job Details" leftIcon="briefcase" showBackButton={true}>
        <View style={styles.centerContainer}>
          <Typography>Job not found</Typography>
        </View>
      </SeekerHeaderWrapper>
    );
  }

  const isJobClosed = job.status?.toLowerCase() === 'closed' || job.status?.toLowerCase() === 'completed';
  const listerUserId = (job as any)?.createdBy?._id || (job as any)?.createdBy;
  const listerName = (job as any)?.createdBy?.first_name 
    ? `${(job as any).createdBy.first_name} ${(job as any).createdBy.last_name || ''}`.trim()
    : undefined;

  return (
    <>
      <SeekerHeaderWrapper headerTitle="Job Details" leftIcon="briefcase" showBackButton={true}>
      <ScrollView 
        style={styles.container} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Header Card */}
          <View style={styles.headerCard}>
            <View style={styles.jobIconContainer}>
              <Feather name="briefcase" size={28} color="#FCA311" />
            </View>
            <View style={styles.titleContainer}>
              <Typography style={styles.title}>{job.jobTitle || 'N/A'}</Typography>
              {matchScore !== null && (
                <View style={styles.matchScoreBadge}>
                  <Feather name="target" size={14} color="#fff" />
                  <Typography style={styles.matchScoreText}>
                    {matchScore}% Match
                  </Typography>
                </View>
              )}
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
              <InfoRow
                label="Job Type"
                value={
                  JobTypeLabels[job.jobType as keyof typeof JobTypeLabels] ||
                  job.jobType || 'N/A'
                }
              />
              <InfoRow
                label="Industry"
                value={
                  IndustryLabels[job.industry as keyof typeof IndustryLabels] ||
                  job.industry || 'N/A'
                }
              />
              <InfoRow label="Work Location" value={job.workLocation || 'N/A'} />
              <InfoRow label="Positions" value={job.positions?.toString() || 'N/A'} />
              <InfoRow label="Posted On" value={formatDate(job.createdAt)} />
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
              <InfoRow label="Amount" value={`$${job.amount?.toLocaleString() || 0}`} />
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
                <Feather name="award" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>Requirements</Typography>
            </View>
            <View style={styles.sectionContent}>
              <InfoRow label="Experience Level" value={job.experienceLevel || 'N/A'} />
              <InfoRow label="Education" value={job.education || 'N/A'} />
              {job.requiredSkills && job.requiredSkills.length > 0 && (
                <View style={styles.skillsContainer}>
                  <Typography style={styles.skillsLabel}>Required Skills:</Typography>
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

          {/* Match Score Breakdown */}
          {matchScoreData?.breakdown && (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionIconContainer}>
                  <Feather name="bar-chart-2" size={20} color="#FCA311" />
                </View>
                <Typography style={styles.sectionTitle}>Match Breakdown</Typography>
              </View>
              <View style={styles.sectionContent}>
                <InfoRow
                  label="Skills Match"
                  value={`${matchScoreData.breakdown.skills || 0}%`}
                />
                <InfoRow
                  label="Experience Match"
                  value={`${matchScoreData.breakdown.experience || 0}%`}
                />
                <InfoRow
                  label="Location Match"
                  value={`${matchScoreData.breakdown.location || 0}%`}
                />
                <InfoRow
                  label="Education Match"
                  value={`${matchScoreData.breakdown.education || 0}%`}
                />
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            {!isJobClosed && !hasApplied && (
              <TouchableOpacity
                style={styles.applyButton}
                onPress={handleApply}
                activeOpacity={0.8}
                disabled={isApplying}>
                {isApplying ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Feather name="send" size={18} color="#fff" />
                    <Typography style={styles.applyButtonText}>Apply for Job</Typography>
                  </>
                )}
              </TouchableOpacity>
            )}
            
            {!isJobClosed && hasApplied && (
              <View style={[styles.applyButton, styles.appliedButton]}>
                <Feather name="check-circle" size={18} color="#059669" />
                <Typography style={[styles.applyButtonText, styles.appliedButtonText]}>
                  Already Applied
                </Typography>
              </View>
            )}

            {isJobClosed && listerUserId && (
              <TouchableOpacity
                style={[styles.applyButton, styles.rateButton]}
                onPress={() => {
                  (navigation as any).navigate('ReviewRating', {
                    userId: listerUserId,
                    userName: listerName,
                    userRole: 'Gig Lister',
                    jobId: job._id,
                  });
                }}
                activeOpacity={0.8}>
                <Feather name="star" size={18} color="#fff" />
                <Typography style={styles.applyButtonText}>Rate Lister</Typography>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SeekerHeaderWrapper>
      <ConfirmationDialog
        visible={applyDialog.visible}
        onClose={applyDialog.hideConfirmation}
        onConfirm={applyDialog.handleConfirm}
        title={applyDialog.options?.title || ''}
        message={applyDialog.options?.message || ''}
        confirmText={applyDialog.options?.confirmText}
        cancelText={applyDialog.options?.cancelText}
        variant={applyDialog.options?.variant}
        icon={applyDialog.options?.icon}
        loading={applyDialog.loading}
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
    backgroundColor: '#F9FAFB',
    minHeight: 200,
  },
  content: {
    padding: Dimensions.get('window').width < 375 ? 12 : 16,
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
  jobIconContainer: {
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
  matchScoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FCA311',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 6,
  },
  matchScoreText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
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
    marginTop: 12,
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
    marginTop: 8,
    marginBottom: 16,
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCA311',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    gap: 8,
    elevation: 4,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  appliedButton: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#059669',
    shadowColor: '#059669',
    shadowOpacity: 0.2,
  },
  appliedButtonText: {
    color: '#059669',
  },
  rateButton: {
    backgroundColor: '#FCA311',
  },
});

export default SeekerJobDetails;

