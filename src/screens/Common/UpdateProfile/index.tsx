import React, {useEffect} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Controller, useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import * as z from 'zod';
import Typography from '@/components/ui/Typography';
import CustomTextInput from '@/components/ui/CustomTextInput';
import Feather from 'react-native-vector-icons/Feather';
import {useDispatch, useSelector} from 'react-redux';
import {selectUserDetails} from '@/store/slices/user.selector';
import {useUpdateProfileMutation, useGetProfileQuery} from '@/services/user.Service';
import {setUserDetails} from '@/store/slices/user.slice';

const updateProfileSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone_number: z
    .string()
    .optional()
    .refine(
      val => !val || /^\d+$/.test(val),
      'Phone number must contain only digits',
    ),
  location: z.string().optional(),
});

type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;

const UpdateProfile: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const userDetails = useSelector(selectUserDetails);
  const {data: profileData, isLoading: isLoadingProfile} = useGetProfileQuery();
  const [updateProfile, {isLoading: isUpdating}] = useUpdateProfileMutation();

  const {
    control,
    handleSubmit,
    setValue,
    formState: {errors},
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      first_name: userDetails?.first_name || '',
      last_name: userDetails?.last_name || '',
      email: userDetails?.email || '',
      phone_number: userDetails?.phone_number?.toString() || '',
      location: userDetails?.location || '',
    },
  });

  useEffect(() => {
    navigation.setOptions({
      title: 'Update Profile',
      headerShown: true,
    });
  }, [navigation]);

  useEffect(() => {
    if (profileData) {
      setValue('first_name', profileData.first_name || '');
      setValue('last_name', profileData.last_name || '');
      setValue('email', profileData.email || '');
      setValue('phone_number', profileData.phone_number?.toString() || '');
      setValue('location', profileData.location || '');
    } else if (userDetails) {
      setValue('first_name', userDetails.first_name || '');
      setValue('last_name', userDetails.last_name || '');
      setValue('email', userDetails.email || '');
      setValue('phone_number', userDetails.phone_number?.toString() || '');
      setValue('location', userDetails.location || '');
    }
  }, [profileData, userDetails, setValue]);

  const onSubmit = async (data: UpdateProfileFormData) => {
    try {
      const payload: any = {
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
      };

      if (data.phone_number) {
        payload.phone_number = parseInt(data.phone_number, 10);
      }

      if (data.location) {
        payload.location = data.location;
      }

      const updatedProfile = await updateProfile(payload).unwrap();
      
      // Update Redux store with new user details
      dispatch(
        setUserDetails({
          ...userDetails,
          ...updatedProfile,
        }),
      );

      Alert.alert('Success', 'Profile updated successfully', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error?.data?.message || 'Failed to update profile. Please try again.',
      );
    }
  };

  if (isLoadingProfile) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FCA311" />
        <Typography style={styles.loadingText}>Loading profile...</Typography>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        {/* Header Section */}
        <View style={styles.headerCard}>
          <View style={styles.avatarContainer}>
            <Typography style={styles.avatarText}>
              {userDetails?.first_name?.charAt(0)?.toUpperCase() || 'U'}
            </Typography>
          </View>
          <Typography style={styles.headerTitle}>Update Your Profile</Typography>
          <Typography style={styles.headerSubtitle}>
            Keep your information up to date
          </Typography>
        </View>

        {/* Form Section */}
        <View style={styles.formCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="user" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Personal Information</Typography>
          </View>

          <View style={styles.formContent}>
            {/* First Name */}
            <View style={styles.inputGroup}>
              <Typography style={styles.inputLabel}>First Name *</Typography>
              <Controller
                control={control}
                name="first_name"
                render={({field: {onChange, value}}) => (
                  <CustomTextInput
                    placeholder="Enter first name"
                    value={value}
                    onChangeText={onChange}
                    error={errors.first_name?.message}
                    style={styles.input}
                  />
                )}
              />
            </View>

            {/* Last Name */}
            <View style={styles.inputGroup}>
              <Typography style={styles.inputLabel}>Last Name *</Typography>
              <Controller
                control={control}
                name="last_name"
                render={({field: {onChange, value}}) => (
                  <CustomTextInput
                    placeholder="Enter last name"
                    value={value}
                    onChangeText={onChange}
                    error={errors.last_name?.message}
                    style={styles.input}
                  />
                )}
              />
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Typography style={styles.inputLabel}>Email *</Typography>
              <Controller
                control={control}
                name="email"
                render={({field: {onChange, value}}) => (
                  <CustomTextInput
                    placeholder="Enter email address"
                    value={value}
                    onChangeText={onChange}
                    keyboardType="email-address"
                    error={errors.email?.message}
                    style={styles.input}
                  />
                )}
              />
            </View>

            {/* Phone Number */}
            <View style={styles.inputGroup}>
              <Typography style={styles.inputLabel}>Phone Number</Typography>
              <Controller
                control={control}
                name="phone_number"
                render={({field: {onChange, value}}) => (
                  <CustomTextInput
                    placeholder="Enter phone number"
                    value={value}
                    onChangeText={onChange}
                    keyboardType="phone-pad"
                    error={errors.phone_number?.message}
                    style={styles.input}
                  />
                )}
              />
            </View>

            {/* Location */}
            <View style={styles.inputGroup}>
              <Typography style={styles.inputLabel}>Location</Typography>
              <Controller
                control={control}
                name="location"
                render={({field: {onChange, value}}) => (
                  <CustomTextInput
                    placeholder="Enter location"
                    value={value}
                    onChangeText={onChange}
                    error={errors.location?.message}
                    style={styles.input}
                  />
                )}
              />
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}>
            <Typography style={styles.cancelButtonText}>Cancel</Typography>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSubmit(onSubmit)}
            activeOpacity={0.8}
            disabled={isUpdating}>
            {isUpdating ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Feather name="check" size={18} color="#fff" />
                <Typography style={styles.saveButtonText}>Save Changes</Typography>
              </>
            )}
          </TouchableOpacity>
        </View>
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
  content: {
    padding: Dimensions.get('window').width < 375 ? 12 : 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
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
    alignItems: 'center',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FCA311',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  formCard: {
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
    marginBottom: 20,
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
  formContent: {
    paddingTop: 4,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    marginBottom: 0,
  },
  actionsContainer: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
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
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default UpdateProfile;

