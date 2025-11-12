import React, {useEffect, useState} from 'react';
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
import {useGetJobDetailsQuery} from '@/services/job.service';
import {useLazyGetMatchScoreQuery} from '@/services/matching.service';
import {useApplyForJobMutation} from '@/services/application.service';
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
  const [matchScore, setMatchScore] = useState<number | null>(null);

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
    Alert.alert(
      'Apply for Job',
      'Are you sure you want to apply for this job?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Apply',
          onPress: async () => {
            try {
              await applyForJob(jobId).unwrap();
              Alert.alert('Success', 'Application submitted successfully!');
              refetch();
            } catch (error: any) {
              Alert.alert(
                'Error',
                error?.data?.message || 'Failed to apply for job',
              );
            }
          },
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <SeekerHeaderWrapper headerTitle="Job Details">
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FCA311" />
        </View>
      </SeekerHeaderWrapper>
    );
  }

  if (!job) {
    return (
      <SeekerHeaderWrapper headerTitle="Job Details">
        <View style={styles.centerContainer}>
          <Typography>Job not found</Typography>
        </View>
      </SeekerHeaderWrapper>
    );
  }

  return (
    <SeekerHeaderWrapper headerTitle="Job Details">
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Header Section */}
          <View style={styles.header}>
            <Typography style={styles.title}>{job.jobTitle}</Typography>
            {matchScore !== null && (
              <View style={styles.matchScoreContainer}>
                <Typography style={styles.matchScoreLabel}>Match Score</Typography>
                <Typography style={styles.matchScoreValue}>
                  {matchScore}%
                </Typography>
              </View>
            )}
          </View>

          {/* Job Information */}
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>Job Information</Typography>
            <InfoRow
              label="Job Type"
              value={
                JobTypeLabels[job.jobType as keyof typeof JobTypeLabels] ||
                job.jobType
              }
            />
            <InfoRow
              label="Industry"
              value={
                IndustryLabels[job.industry as keyof typeof IndustryLabels] ||
                job.industry
              }
            />
            <InfoRow label="Work Location" value={job.workLocation} />
            <InfoRow label="Positions" value={job.positions?.toString() || 'N/A'} />
            <InfoRow label="Posted On" value={formatDate(job.createdAt)} />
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
            <InfoRow label="Amount" value={`$${job.amount.toLocaleString()}`} />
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

          {/* Match Score Breakdown */}
          {matchScoreData?.breakdown && (
            <View style={styles.section}>
              <Typography style={styles.sectionTitle}>Match Breakdown</Typography>
              <InfoRow
                label="Skills Match"
                value={`${matchScoreData.breakdown.skills}%`}
              />
              <InfoRow
                label="Experience Match"
                value={`${matchScoreData.breakdown.experience}%`}
              />
              <InfoRow
                label="Location Match"
                value={`${matchScoreData.breakdown.location}%`}
              />
              <InfoRow
                label="Education Match"
                value={`${matchScoreData.breakdown.education}%`}
              />
            </View>
          )}

          {/* Apply Button */}
          <View style={styles.actionsContainer}>
            <CustomButton
              title="Apply for Job"
              onPress={handleApply}
              style={styles.applyButton}
              loading={isApplying}
            />
          </View>
        </View>
      </ScrollView>
    </SeekerHeaderWrapper>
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
    minHeight: 200,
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
  matchScoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FCA311',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  matchScoreLabel: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  matchScoreValue: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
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
  },
  applyButton: {
    backgroundColor: '#FCA311',
  },
});

export default SeekerJobDetails;

