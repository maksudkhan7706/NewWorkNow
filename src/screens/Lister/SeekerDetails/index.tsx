import React, {useEffect} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';
import InfoRow from '@/components/ui/InfoRow';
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

  const getStatusBadgeStyle = (status: string) => {
    const statusLower = status?.toLowerCase() || '';
    
    if (statusLower === 'hired') {
      return {backgroundColor: '#ECFDF5', color: '#059669'};
    } else if (statusLower === 'shortlisted') {
      return {backgroundColor: '#FFF7E6', color: '#FCA311'};
    } else if (statusLower === 'rejected') {
      return {backgroundColor: '#FEF2F2', color: '#DC2626'};
    } else if (statusLower === 'completed') {
      return {backgroundColor: '#F3F4F6', color: '#6B7280'};
    }
    return {backgroundColor: '#FEF3C7', color: '#D97706'};
  };

  const statusStyle = getStatusBadgeStyle(seeker.applicationStatus || 'applied');

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        {/* Header Section */}
        <View style={styles.headerCard}>
          <View style={styles.headerContent}>
            <View style={styles.avatarContainer}>
              <Typography style={styles.avatarText}>
                {seeker.seekerName?.charAt(0)?.toUpperCase() || 'U'}
              </Typography>
            </View>
            <View style={styles.titleContainer}>
              <Typography style={styles.title}>
                {seeker.seekerName || 'N/A'}
              </Typography>
              {seeker.rating && (
                <View style={styles.ratingContainer}>
                  <Feather name="star" size={16} color="#F59E0B" />
                  <Typography style={styles.ratingText}>
                    {seeker.rating.toFixed(1)}/5
                  </Typography>
                </View>
              )}
            </View>
          </View>
          <View style={[styles.statusBadge, {backgroundColor: statusStyle.backgroundColor}]}>
            <Typography style={[styles.statusText, {color: statusStyle.color}]}>
              {seeker.applicationStatus?.charAt(0).toUpperCase() + seeker.applicationStatus?.slice(1) || 'Applied'}
            </Typography>
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="user" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Contact Information</Typography>
          </View>
          <View style={styles.sectionContent}>
            <InfoRow label="Email" value={seeker.seekerEmail || 'N/A'} />
            <InfoRow label="Phone" value={seeker.seekerPhone?.toString() || 'N/A'} />
            {seeker.appliedAt && (
              <InfoRow label="Applied On" value={formatDate(seeker.appliedAt)} />
            )}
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
            <InfoRow label="Job Title" value={seeker.jobTitle || 'N/A'} />
            <InfoRow label="Location" value={seeker.jobWorkLocation || 'N/A'} />
            {seeker.jobAmount && (
              <InfoRow
                label="Amount"
                value={`$${seeker.jobAmount.toLocaleString()}`}
              />
            )}
            {seeker.jobPaymentType && (
              <InfoRow
                label="Payment Type"
                value={seeker.jobPaymentType === 'hourly' ? 'Hourly' : 'Contractual'}
              />
            )}
            {seeker.jobIndustry && (
              <InfoRow
                label="Industry"
                value={
                  IndustryLabels[seeker.jobIndustry as keyof typeof IndustryLabels] ||
                  seeker.jobIndustry
                }
              />
            )}
            {seeker.jobType && (
              <InfoRow
                label="Job Type"
                value={
                  JobTypeLabels[seeker.jobType as keyof typeof JobTypeLabels] ||
                  seeker.jobType
                }
              />
            )}
            {seeker.jobPositions && (
              <InfoRow label="Positions" value={seeker.jobPositions.toString()} />
            )}
          </View>
        </View>

        {/* Required Skills */}
        {seeker.jobRequiredSkills && seeker.jobRequiredSkills.length > 0 && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="award" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>Required Skills</Typography>
            </View>
            <View style={styles.sectionContent}>
              <View style={styles.skillsList}>
                {seeker.jobRequiredSkills.map((skill, index) => (
                  <View key={index} style={styles.skillTag}>
                    <Typography style={styles.skillText}>{skill}</Typography>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Shift Information */}
        {seeker.shiftId && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="clock" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>Shift Information</Typography>
            </View>
            <View style={styles.sectionContent}>
              {seeker.shiftStartDate && (
                <InfoRow label="Start Date" value={formatDate(seeker.shiftStartDate)} />
              )}
              {seeker.shiftEndDate && (
                <InfoRow label="End Date" value={formatDate(seeker.shiftEndDate)} />
              )}
              {seeker.shiftStartTime && (
                <InfoRow label="Start Time" value={seeker.shiftStartTime} />
              )}
              {seeker.shiftEndTime && (
                <InfoRow label="End Time" value={seeker.shiftEndTime} />
              )}
              {seeker.shiftStatus && (
                <InfoRow
                  label="Status"
                  value={seeker.shiftStatus.charAt(0).toUpperCase() + seeker.shiftStatus.slice(1).replace(/_/g, ' ')}
                />
              )}
            </View>
          </View>
        )}

        {/* Job Description */}
        {seeker.jobDescription && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="file-text" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>Job Description</Typography>
            </View>
            <View style={styles.sectionContent}>
              <Typography style={styles.description}>
                {seeker.jobDescription}
              </Typography>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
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
  avatarContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FCA311',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 32,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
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
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  skillTag: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#FEF3C7',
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
});

export default SeekerDetails;

