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
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';
import CustomButton from '@/components/ui/CustomButton';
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

  useEffect(() => {
    navigation.setOptions({
      title: 'Job Details',
      headerShown: true,
    });
  }, [navigation]);

  const handleStatusChange = async (newStatus: JobStatus) => {
    try {
      await updateJobStatus({jobId, status: newStatus}).unwrap();
      Alert.alert('Success', 'Job status updated successfully');
      refetch();
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to update status');
    }
  };

  const handleCloseJob = async () => {
    Alert.alert(
      'Close Job',
      'Are you sure you want to close this job?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Close',
          style: 'destructive',
          onPress: async () => {
            try {
              await closeJob(jobId).unwrap();
              Alert.alert('Success', 'Job closed successfully');
              refetch();
            } catch (error: any) {
              Alert.alert('Error', error?.data?.message || 'Failed to close job');
            }
          },
        },
      ],
    );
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

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        {/* Header Section */}
        <View style={styles.header}>
          <Typography style={styles.title}>{job.jobTitle}</Typography>
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    JobStatusColor[
                      job.status.toUpperCase() as keyof typeof JobStatusColor
                    ] || '#9E9E9E',
                },
              ]}>
              <Typography style={styles.statusText}>
                {job.status.toUpperCase()}
              </Typography>
            </View>
          </View>
        </View>

        {/* Job Information */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Job Information</Typography>

          <InfoRow label="Job Type" value={JobTypeLabels[job.jobType as keyof typeof JobTypeLabels] || job.jobType} />
          <InfoRow label="Industry" value={IndustryLabels[job.industry as keyof typeof IndustryLabels] || job.industry} />
          <InfoRow label="Work Location" value={job.workLocation} />
          <InfoRow label="Positions" value={job.positions?.toString() || 'N/A'} />
          <InfoRow label="Posted On" value={formatDate(job.createdAt)} />
          {job.updatedAt && (
            <InfoRow label="Last Updated" value={formatDate(job.updatedAt)} />
          )}
        </View>

        {/* Schedule Information */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Schedule</Typography>
          <InfoRow label="Shift Starts" value={formatDate(job.shiftStartsAt)} />
          <InfoRow label="Shift Ends" value={formatDate(job.shiftEndsAt)} />
          {job.preferredShift && (
            <InfoRow label="Preferred Shift" value={job.preferredShift} />
          )}
        </View>

        {/* Compensation */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Compensation</Typography>
          <InfoRow
            label="Amount"
            value={`$${job.amount.toLocaleString()}`}
          />
          <InfoRow
            label="Payment Type"
            value={job.paymentType === 'hourly' ? 'Hourly' : 'Contractual'}
          />
        </View>

        {/* Requirements */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Requirements</Typography>
          <InfoRow label="Experience Level" value={job.experienceLevel} />
          <InfoRow label="Education" value={job.education} />
          {job.requiredSkills && job.requiredSkills.length > 0 && (
            <View style={styles.skillsContainer}>
              <Typography style={styles.label}>Required Skills:</Typography>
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

        {/* Description */}
        {job.description && (
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>Description</Typography>
            <Typography style={styles.description}>{job.description}</Typography>
          </View>
        )}

        {/* Settings */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Settings</Typography>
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

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          {job.status !== JobStatus.CLOSED && (
            <>
              <CustomButton
                title="Edit Job"
                onPress={() => {
                  navigation.navigate('UpdateJob', {jobId: job._id});
                }}
                style={styles.editButton}
              />
              <CustomButton
                title="Close Job"
                onPress={handleCloseJob}
                style={styles.closeButton}
                loading={isClosing}
              />
            </>
          )}
        </View>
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
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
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
  skillsContainer: {
    marginTop: 8,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  skillTag: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  skillText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  description: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  actionsContainer: {
    marginTop: 16,
    marginBottom: 32,
    gap: 12,
  },
  editButton: {
    backgroundColor: '#FCA311',
  },
  closeButton: {
    backgroundColor: '#F44336',
  },
});

export default JobDetails;

