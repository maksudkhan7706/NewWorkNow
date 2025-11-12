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
import {
  useGetApplicationDetailsQuery,
  useApproveApplicationMutation,
  useRejectApplicationMutation,
  useHireApplicationMutation,
} from '@/services/application.service';
import {ApplicationStatus, ApplicationStatusColor} from '@/types/application';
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

  useEffect(() => {
    navigation.setOptions({
      title: 'Application Details',
      headerShown: true,
    });
  }, [navigation]);

  const handleApprove = async () => {
    try {
      await approveApplication(applicationId).unwrap();
      Alert.alert('Success', 'Application approved successfully');
      refetch();
    } catch (error: any) {
      Alert.alert('Error', error?.data?.message || 'Failed to approve application');
    }
  };

  const handleReject = () => {
    Alert.alert(
      'Reject Application',
      'Are you sure you want to reject this application?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              await rejectApplication(applicationId).unwrap();
              Alert.alert('Success', 'Application rejected');
              refetch();
            } catch (error: any) {
              Alert.alert('Error', error?.data?.message || 'Failed to reject application');
            }
          },
        },
      ],
    );
  };

  const handleHire = () => {
    Alert.alert(
      'Hire Applicant',
      'Are you sure you want to hire this applicant?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Hire',
          onPress: async () => {
            try {
              await hireApplication(applicationId).unwrap();
              Alert.alert('Success', 'Applicant hired successfully');
              refetch();
            } catch (error: any) {
              Alert.alert('Error', error?.data?.message || 'Failed to hire applicant');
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

  if (!application) {
    return (
      <View style={styles.centerContainer}>
        <Typography>Application not found</Typography>
      </View>
    );
  }

  const statusColor =
    ApplicationStatusColor[
      application.status.toUpperCase() as keyof typeof ApplicationStatusColor
    ] || '#9E9E9E';

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        {/* Header Section */}
        <View style={styles.header}>
          <Typography style={styles.title}>{application.jobTitle}</Typography>
          <View style={[styles.statusBadge, {backgroundColor: statusColor}]}>
            <Typography style={styles.statusText}>
              {application.status.toUpperCase()}
            </Typography>
          </View>
        </View>

        {/* Applicant Information */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Applicant Information</Typography>
          <InfoRow label="Name" value={application.applicantName} />
          <InfoRow label="Email" value={application.applicantEmail} />
          <InfoRow label="Applied On" value={formatDate(application.appliedAt)} />
        </View>

        {/* Job Information */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Job Information</Typography>
          <InfoRow label="Job Title" value={application.jobTitle} />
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

        {/* Cover Letter */}
        {application.coverLetter && (
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>Cover Letter</Typography>
            <Typography style={styles.description}>
              {application.coverLetter}
            </Typography>
          </View>
        )}

        {/* Description */}
        {application.jobDescription && (
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>Job Description</Typography>
            <Typography style={styles.description}>
              {application.jobDescription}
            </Typography>
          </View>
        )}

        {/* Action Buttons */}
        {application.status !== ApplicationStatus.HIRED &&
          application.status !== ApplicationStatus.REJECTED && (
            <View style={styles.actionsContainer}>
              {application.status === ApplicationStatus.APPLIED && (
                <>
                  <CustomButton
                    title="Approve"
                    onPress={handleApprove}
                    style={styles.approveButton}
                    loading={isApproving}
                  />
                  <CustomButton
                    title="Reject"
                    onPress={handleReject}
                    style={styles.rejectButton}
                    loading={isRejecting}
                  />
                </>
              )}
              {application.status === ApplicationStatus.SHORTLISTED && (
                <CustomButton
                  title="Hire"
                  onPress={handleHire}
                  style={styles.hireButton}
                  loading={isHiring}
                />
              )}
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
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  rejectButton: {
    backgroundColor: '#F44336',
  },
  hireButton: {
    backgroundColor: '#2196F3',
  },
});

export default ApplicationDetails;

