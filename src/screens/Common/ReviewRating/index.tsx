import React, {useState} from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Typography from '@/components/ui/Typography';
import Feather from 'react-native-vector-icons/Feather';
import CustomButton from '@/components/ui/CustomButton';
import {useGetUserRatingQuery, useCreateRatingMutation} from '@/services/rating.service';
import {useGetUnreadCountQuery} from '@/services/notification.service';

interface RouteParams {
  userId: string;
  userName?: string;
  userRole?: string;
  shiftId?: string;
  jobId?: string;
  applicationId?: string;
}

const ReviewRating: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as RouteParams;

  const {userId, userName, userRole, shiftId, jobId, applicationId} = params;

  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const [privateNote, setPrivateNote] = useState('');

  const {data: ratingData, isLoading} = useGetUserRatingQuery(userId, {
    skip: !userId,
  });
  const [createRating, {isLoading: isSubmitting}] = useCreateRatingMutation();
  const {data: unreadData} = useGetUnreadCountQuery(undefined, {
    pollingInterval: 30000,
  });

  const unreadCount = unreadData?.unreadCount || 0;

  const availableTags = [
    'Punctual',
    'Communicative',
    'Professional',
    'Hardworking',
    'Friendly',
  ];

  const user = ratingData?.user || {
    first_name: userName?.split(' ')[0] || 'User',
    last_name: userName?.split(' ').slice(1).join(' ') || '',
    role: userRole || 'Gig Lister',
  };

  const stats = ratingData?.stats || {
    averageRating: 0,
    totalReviews: 0,
    ratingBreakdown: {
      five: 0,
      four: 0,
      three: 0,
      two: 0,
      one: 0,
    },
  };

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async () => {
    if (selectedRating === 0) {
      Alert.alert('Rating Required', 'Please select a rating before submitting.');
      return;
    }

    try {
      // Determine rating type based on context
      // For seekers rating listers: USER_TO_USER (maps to SEEKER_TO_PROVIDER on backend)
      // For listers rating seekers: USER_TO_USER (maps to PROVIDER_TO_SEEKER on backend)
      await createRating({
        ratedUserId: userId,
        shiftId,
        jobId,
        applicationId,
        ratingType: 'USER_TO_USER', // Backend will map this based on user role
        rating: selectedRating,
        review: feedback || undefined,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        isPublic: true,
        privateNote: privateNote || undefined,
      }).unwrap();

      Alert.alert('Success', 'Your review has been submitted successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.data?.message || 'Failed to submit review. Please try again.',
      );
    }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Feather key={i} name="star" size={20} color="#FCA311" style={styles.starIcon} />,
      );
    }

    if (hasHalfStar) {
      stars.push(
        <Feather
          key="half"
          name="star"
          size={20}
          color="#FCA311"
          style={[styles.starIcon, styles.halfStar]}
        />,
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <Feather
          key={`empty-${i}`}
          name="star"
          size={20}
          color="#E5E7EB"
          style={styles.starIcon}
        />,
      );
    }

    return stars;
  };

  const getRatingPercentage = (count: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((count / total) * 100);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#FCA311" />
          <Typography style={styles.loaderText}>Loading...</Typography>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}>
          <Feather name="arrow-left" size={22} color="#111827" />
        </TouchableOpacity>
        <Typography style={styles.headerTitle}>Review & Rating</Typography>
        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Notifications' as never)}
            style={styles.notificationButton}
            activeOpacity={0.7}>
            <Feather name="bell" size={22} color="#111827" />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Typography style={styles.badgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Typography>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('ProfileScreen' as never)}
            style={styles.profileButton}
            activeOpacity={0.7}>
            <Feather name="user" size={22} color="#111827" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* User Info */}
        <View style={styles.userSection}>
          <View style={styles.avatarContainer}>
            <Typography style={styles.avatarText}>
              {user.first_name?.charAt(0)?.toUpperCase() || 'U'}
            </Typography>
          </View>
          <Typography style={styles.userName}>
            {user.first_name} {user.last_name}
          </Typography>
          <Typography style={styles.userRole}>{user.role}</Typography>
        </View>

        {/* Overall Rating */}
        <View style={styles.ratingSection}>
          <Typography style={styles.questionText}>
            How was your experience with {user.first_name}?
          </Typography>
          <View style={styles.ratingDisplay}>
            <Typography style={styles.ratingValue}>
              {stats.averageRating.toFixed(1)}
            </Typography>
            <View style={styles.starsContainer}>
              {renderStars(stats.averageRating)}
            </View>
            <Typography style={styles.reviewCount}>
              ({stats.totalReviews} Reviews)
            </Typography>
          </View>

          {/* Rating Breakdown */}
          <View style={styles.breakdownContainer}>
            {[5, 4, 3, 2, 1].map(star => {
              const count =
                star === 5
                  ? stats.ratingBreakdown.five
                  : star === 4
                  ? stats.ratingBreakdown.four
                  : star === 3
                  ? stats.ratingBreakdown.three
                  : star === 2
                  ? stats.ratingBreakdown.two
                  : stats.ratingBreakdown.one;
              const percentage = getRatingPercentage(count, stats.totalReviews);
              return (
                <View key={star} style={styles.breakdownRow}>
                  <Typography style={styles.breakdownLabel}>{star} star</Typography>
                  <View style={styles.progressBarContainer}>
                    <View
                      style={[
                        styles.progressBar,
                        {width: `${percentage}%`, backgroundColor: '#FCA311'},
                      ]}
                    />
                  </View>
                  <Typography style={styles.breakdownPercentage}>{percentage}%</Typography>
                </View>
              );
            })}
          </View>
        </View>

        {/* Rate Your Experience */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Rate your experience</Typography>
          <View style={styles.ratingButtonsContainer}>
            {[1, 2, 3, 4, 5].map(rating => (
              <TouchableOpacity
                key={rating}
                style={[
                  styles.ratingButton,
                  selectedRating === rating && styles.ratingButtonSelected,
                ]}
                onPress={() => setSelectedRating(rating)}
                activeOpacity={0.7}>
                <Typography
                  style={[
                    styles.ratingButtonText,
                    selectedRating === rating && styles.ratingButtonTextSelected,
                  ]}>
                  {rating}
                </Typography>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Select Tags */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Select tags</Typography>
          <View style={styles.tagsContainer}>
            {availableTags.map(tag => (
              <TouchableOpacity
                key={tag}
                style={[
                  styles.tagButton,
                  selectedTags.includes(tag) && styles.tagButtonSelected,
                ]}
                onPress={() => handleTagToggle(tag)}
                activeOpacity={0.7}>
                <Typography
                  style={[
                    styles.tagText,
                    selectedTags.includes(tag) && styles.tagTextSelected,
                  ]}>
                  {tag}
                </Typography>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.addTagButton} activeOpacity={0.7}>
              <Typography style={styles.addTagText}>Add+</Typography>
            </TouchableOpacity>
          </View>
        </View>

        {/* Feedback */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Feedback</Typography>
          <TextInput
            style={styles.textArea}
            placeholder="Share your experience..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={6}
            value={feedback}
            onChangeText={setFeedback}
            textAlignVertical="top"
          />
        </View>

        {/* Private Note */}
        <View style={styles.section}>
          <Typography style={styles.sectionTitle}>Private note</Typography>
          <TextInput
            style={styles.textArea}
            placeholder="Add a private note (only visible to you)..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={6}
            value={privateNote}
            onChangeText={setPrivateNote}
            textAlignVertical="top"
          />
        </View>

        {/* Submit Button */}
        <CustomButton
          title="Submit"
          onPress={handleSubmit}
          loading={isSubmitting}
          style={styles.submitButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
    textAlign: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationButton: {
    padding: 8,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  profileButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  userSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#6B7280',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  userRole: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
  },
  ratingSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 20,
    textAlign: 'center',
  },
  ratingDisplay: {
    alignItems: 'center',
    marginBottom: 24,
  },
  ratingValue: {
    fontSize: 48,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  starIcon: {
    marginHorizontal: 2,
  },
  halfStar: {
    opacity: 0.5,
  },
  reviewCount: {
    fontSize: 14,
    color: '#6B7280',
  },
  breakdownContainer: {
    gap: 12,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  breakdownLabel: {
    fontSize: 12,
    color: '#6B7280',
    width: 50,
  },
  progressBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  breakdownPercentage: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    width: 40,
    textAlign: 'right',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  ratingButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  ratingButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingButtonSelected: {
    borderColor: '#FCA311',
    backgroundColor: '#FFF7E6',
  },
  ratingButtonText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#9CA3AF',
  },
  ratingButtonTextSelected: {
    color: '#FCA311',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tagButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  tagButtonSelected: {
    borderColor: '#FCA311',
    backgroundColor: '#FFF7E6',
  },
  tagText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  tagTextSelected: {
    color: '#FCA311',
  },
  addTagButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FCA311',
    backgroundColor: '#FFF7E6',
  },
  addTagText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FCA311',
  },
  textArea: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
    fontSize: 15,
    color: '#111827',
    minHeight: 120,
    textAlignVertical: 'top',
  },
  submitButton: {
    marginTop: 8,
    marginBottom: 20,
  },
});

export default ReviewRating;

