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
import {useGetSeekerDetailsQuery} from '@/services/seeker.service';
import {formatDate} from '@/utils/functions';
import {IndustryLabels, JobTypeLabels} from '@/types/app';

type RouteParams = {
  seekerId: string;
  applicationId?: string;
};

const SeekerDetails: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {seekerId, applicationId} = (route.params as RouteParams) || {};

  const {data: seeker, isLoading, refetch} = useGetSeekerDetailsQuery(
    {seekerId, applicationId},
    {
      skip: !seekerId,
    },
  );

  useEffect(() => {
    navigation.setOptions({
      title: 'Seeker Details',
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

  if (!seeker) {
    return (
      <View style={styles.centerContainer}>
        <Typography>Seeker not found</Typography>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        {/* Header Section */}
        <View style={styles.header}>
          <Typography style={styles.title}>
            {seeker.seekerName}
          </Typography>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  seeker.applicationStatus === 'hired'
                    ? '#4CAF50'
                    : seeker.applicationStatus === 'shortlisted'
                    ? '#2196F3'
                    : seeker.applicationStatus === 'rejected'
                    ? '#F44336'
                    : '#FF9800',
              },
            ]}>
            <Typography style={styles.statusText}>
              {seeker.applicationStatus?.toUpperCase() || 'APPLIED'}
            </Typography>
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Contact Information</Typography>
          <InfoRow label="Email" value={seeker.seekerEmail} />
          <InfoRow label="Phone" value={seeker.seekerPhone?.toString() || 'N/A'} />
          {seeker.appliedAt && (
            <InfoRow label="Applied On" value={formatDate(seeker.appliedAt)} />
          )}
        </View>

        {/* Job Information */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Job Information</Typography>
          <InfoRow label="Job Title" value={seeker.jobTitle} />
          <InfoRow label="Location" value={seeker.jobWorkLocation} />
          <InfoRow
            label="Amount"
            value={`$${seeker.jobAmount.toLocaleString()}`}
          />
          <InfoRow
            label="Payment Type"
            value={seeker.jobPaymentType === 'hourly' ? 'Hourly' : 'Contractual'}
          />
          <InfoRow
            label="Industry"
            value={
              IndustryLabels[seeker.jobIndustry as keyof typeof IndustryLabels] ||
              seeker.jobIndustry
            }
          />
          <InfoRow
            label="Job Type"
            value={
              JobTypeLabels[seeker.jobType as keyof typeof JobTypeLabels] ||
              seeker.jobType
            }
          />
          <InfoRow label="Positions" value={seeker.jobPositions?.toString() || 'N/A'} />
        </View>

        {/* Requirements */}
        {seeker.jobRequiredSkills && seeker.jobRequiredSkills.length > 0 && (
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>Required Skills</Typography>
            <View style={styles.skillsList}>
              {seeker.jobRequiredSkills.map((skill, index) => (
                <View key={index} style={styles.skillTag}>
                  <Typography style={styles.skillText}>{skill}</Typography>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Shift Information */}
        {seeker.shiftId && (
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>Shift Information</Typography>
            <InfoRow label="Start Date" value={formatDate(seeker.shiftStartDate)} />
            <InfoRow label="End Date" value={formatDate(seeker.shiftEndDate)} />
            <InfoRow label="Start Time" value={seeker.shiftStartTime} />
            <InfoRow label="End Time" value={seeker.shiftEndTime} />
            <InfoRow
              label="Status"
              value={seeker.shiftStatus?.toUpperCase() || 'N/A'}
            />
          </View>
        )}

        {/* Job Description */}
        {seeker.jobDescription && (
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>Job Description</Typography>
            <Typography style={styles.description}>
              {seeker.jobDescription}
            </Typography>
          </View>
        )}

        {/* Rating */}
        {seeker.rating && (
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>Rating</Typography>
            <Typography style={styles.rating}>
              {seeker.rating}/5 ⭐
            </Typography>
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
  rating: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FCA311',
  },
});

export default SeekerDetails;

