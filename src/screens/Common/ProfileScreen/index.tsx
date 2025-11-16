// screens/ProfileScreen.tsx
import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
  TextInput,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import {showSuccessToast, showErrorToast, showInfoToast} from '@/utils/toast';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import type {NavigationProp} from '@react-navigation/native';
import {RootStackParamList} from '@/utils/intefaces';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
// Note: Install react-native-document-picker for file upload: npm install react-native-document-picker
// import * as DocumentPicker from 'react-native-document-picker';
import Typography from '@/components/ui/Typography';
import ConfirmationDialog from '@/components/ui/ConfirmationDialog';
import {useConfirmationDialog} from '@/hooks/useConfirmationDialog';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import {useDispatch, useSelector} from 'react-redux';
import {selectUserDetails} from '@/store/slices/user.selector';
import {UserRoleList, Role, EducationLevelLabels} from '@/types/app';
import {userLogout, setUserDetails} from '@/store/slices/user.slice';
import {
  useUpdateSeekerWorkExperienceMutation,
  useUpdateSeekerAvailabilityMutation,
  useUpdateSeekerWorkLocationMutation,
  useUpdateSeekerIdentityMutation,
  useUpdateSeekerEducationMutation,
} from '@/services/dashboard.service';
import CustomDropdown from '@/components/ui/CustomDropdown';
import useOptions from '@/hooks/useOptions';
import {
  useUploadResumeMutation,
  useGetMyResumesQuery,
  useDeleteResumeMutation,
} from '@/services/resume.service';
import {useGetProfileQuery} from '@/services/user.Service';
import {Resume} from '@/types/resume';

export default function ProfileScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [activeTab, setActiveTab] = useState<'overview' | 'resume' | 'skills' | 'preferences'>('overview');
  const userDetails = useSelector(selectUserDetails);
  const dispatch = useDispatch();

  // Determine user role early
  const isSeeker = userDetails?.role === Role.GigSeeker;
  const isLister = userDetails?.role === Role.GigLister;
  
  // Check if we're in tabs navigator (for Seekers)
  const parentState = navigation.getParent()?.getState();
  const isInTabs = isSeeker && parentState?.type === 'tab';
  
  // Determine if we should show back button
  // Show back button if:
  // 1. We can go back (navigation.canGoBack())
  // 2. AND we're not directly on the Profile tab (for Seekers)
  // For Listers, always show back button if we can go back
  const canGoBack = navigation.canGoBack();
  const isOnProfileTab = isInTabs && parentState?.routes?.[parentState.index]?.name === 'Profile';
  const shouldShowBackButton = canGoBack && !isOnProfileTab;
  
  // Get tab bar height - use Platform constant as fallback
  // Hook must be called unconditionally, but we'll use fallback if not in tabs
  const DEFAULT_TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 85 : 65;
  
  // Always call hook unconditionally (React requirement)
  // It may throw if not in tab navigator, so we check navigation state first
  let tabBarHeightRaw: number;
  try {
    tabBarHeightRaw = useBottomTabBarHeight();
  } catch {
    // If hook throws, use default height only if in tabs
    tabBarHeightRaw = isInTabs ? DEFAULT_TAB_BAR_HEIGHT : 0;
  }
  
  // Use the hook value if in tabs and valid, otherwise use calculated value
  const tabBarHeight = isInTabs && tabBarHeightRaw > 0 
    ? tabBarHeightRaw 
    : (isInTabs ? DEFAULT_TAB_BAR_HEIGHT : 0);

  // Fetch user profile to get latest data
  const {data: profileData, refetch: refetchProfile} = useGetProfileQuery();

  // Refetch profile data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      refetchProfile();
    }, [refetchProfile]),
  );

  // Confirmation dialogs
  const deleteAccountDialog = useConfirmationDialog();
  const logoutDialog = useConfirmationDialog();
  const deleteResumeDialog = useConfirmationDialog();

  // Form states (only for seekers)
  const [workExperience, setWorkExperience] = useState<string>('');
  const [education, setEducation] = useState<string>('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [workLocation, setWorkLocation] = useState('');
  const [identityDocument, setIdentityDocument] = useState('');

  // Get options
  const {educationOptions} = useOptions();

  // Seeker-specific mutations (only used when isSeeker is true)
  const [updateWorkExperience, {isLoading: isUpdatingExperience}] =
    useUpdateSeekerWorkExperienceMutation();
  const [updateEducation, {isLoading: isUpdatingEducation}] =
    useUpdateSeekerEducationMutation();
  const [updateAvailability, {isLoading: isUpdatingAvailability}] =
    useUpdateSeekerAvailabilityMutation();
  const [updateWorkLocation, {isLoading: isUpdatingLocation}] =
    useUpdateSeekerWorkLocationMutation();
  const [updateIdentity, {isLoading: isUpdatingIdentity}] =
    useUpdateSeekerIdentityMutation();
  const [uploadResume, {isLoading: isUploadingResume}] = useUploadResumeMutation();
  const [deleteResume, {isLoading: isDeletingResume}] = useDeleteResumeMutation();

  // Fetch resumes (only for seekers)
  const {data: resumes, refetch: refetchResumes, isLoading: isLoadingResumes} =
    useGetMyResumesQuery(undefined, {skip: !isSeeker});

  // Initialize form data from profile
  useEffect(() => {
    if (profileData) {
      if (profileData.experience !== undefined) {
        setWorkExperience(profileData.experience.toString());
      }
      if (profileData.education) {
        setEducation(profileData.education);
      }
      if (profileData.skills) {
        setSkills(profileData.skills);
      }
      if (profileData.location) {
        setWorkLocation(profileData.location);
      }
      if (profileData.identityDocument) {
        setIdentityDocument(profileData.identityDocument);
      }
    }
  }, [profileData]);

  const handleDeleteAccount = () => {
    deleteAccountDialog.showConfirmation({
      title: 'Delete Account',
      message: 'Are you sure you want to delete your account? This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
      icon: 'trash-2',
      onConfirm: async () => {
        console.log('Account deleted');
        // TODO: Implement delete account functionality
        showSuccessToast('Account deleted successfully');
      },
    });
  };

  const handleLogout = () => {
    logoutDialog.showConfirmation({
      title: 'Logout',
      message: 'Are you sure you want to logout?',
      confirmText: 'Logout',
      cancelText: 'Cancel',
      variant: 'warning',
      icon: 'log-out',
      onConfirm: async () => {
        dispatch(userLogout());
        showSuccessToast('Logged out successfully');
      },
    });
  };

  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const handleUpdateWorkExperience = async () => {
    const experience = parseInt(workExperience, 10);
    if (isNaN(experience) || experience < 0) {
      showErrorToast('Validation Error', 'Please enter a valid number of years');
      return;
    }

    try {
      await updateWorkExperience(experience).unwrap();
      showSuccessToast('Work experience updated successfully');
      refetchProfile();
    } catch (error: any) {
      showErrorToast('Failed to update work experience', error);
    }
  };

  const handleUpdateEducation = async () => {
    if (!education || education.trim() === '') {
      showErrorToast('Validation Error', 'Please select an education level');
      return;
    }

    try {
      await updateEducation(education).unwrap();
      showSuccessToast('Education updated successfully');
      refetchProfile();
    } catch (error: any) {
      showErrorToast('Failed to update education', error);
    }
  };

  const handleUpdateAvailability = async () => {
    if (skills.length === 0) {
      showErrorToast('Validation Error', 'Please add at least one skill');
      return;
    }

    try {
      await updateAvailability(skills).unwrap();
      showSuccessToast('Skills updated successfully');
      refetchProfile();
    } catch (error: any) {
      showErrorToast('Failed to update skills', error);
    }
  };

  const handleUpdateWorkLocation = async () => {
    if (!workLocation.trim()) {
      showErrorToast('Validation Error', 'Please enter a work location');
      return;
    }

    try {
      await updateWorkLocation(workLocation.trim()).unwrap();
      showSuccessToast('Work location updated successfully');
      refetchProfile();
    } catch (error: any) {
      showErrorToast('Failed to update work location', error);
    }
  };

  const handleUpdateIdentity = async () => {
    if (!identityDocument.trim()) {
      showErrorToast('Validation Error', 'Please enter an identity document URL or identifier');
      return;
    }

    try {
      await updateIdentity(identityDocument.trim()).unwrap();
      showSuccessToast('Identity document updated successfully');
      refetchProfile();
    } catch (error: any) {
      showErrorToast('Failed to update identity document', error);
    }
  };

  const handleResumeUpload = async () => {
    showInfoToast(
      'File Upload',
      'Please install react-native-document-picker to enable file upload functionality. Run: npm install react-native-document-picker',
    );
    // TODO: Uncomment after installing react-native-document-picker
    /*
    try {
      const result = await DocumentPicker.pick({
        type: [DocumentPicker.types.pdf, DocumentPicker.types.doc, DocumentPicker.types.docx],
      });

      const file = result[0];
      const fileData = {
        uri: file.uri,
        type: file.type || 'application/pdf',
        name: file.name || 'resume.pdf',
      };

      try {
        const response = await uploadResume({file: fileData, autoPopulate: true}).unwrap();
        Alert.alert('Success', 'Resume uploaded successfully!');
        refetchResumes();
        refetchProfile();
      } catch (error: any) {
        Alert.alert('Error', error?.data?.message || 'Failed to upload resume');
      }
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        // User cancelled
      } else {
        Alert.alert('Error', 'Failed to pick document');
      }
    }
    */
  };

  const handleDeleteResume = (resumeId: string) => {
    deleteResumeDialog.showConfirmation({
      title: 'Delete Resume',
      message: 'Are you sure you want to delete this resume?',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
      icon: 'trash-2',
      onConfirm: async () => {
        try {
          await deleteResume(resumeId).unwrap();
          showSuccessToast('Resume deleted successfully');
          refetchResumes();
        } catch (error: any) {
          showErrorToast('Failed to delete resume', error);
        }
      },
    });
  };


  // Seeker tabs
  const seekerTabs = [
    {id: 'overview' as const, label: 'Overview'},
    {id: 'resume' as const, label: 'Resume'},
    {id: 'skills' as const, label: 'Skills & Experience'},
    {id: 'preferences' as const, label: 'Preferences'},
  ];

  // Lister tabs (simpler)
  const listerTabs = [
    {id: 'overview' as const, label: 'Overview'},
  ];

  const renderOverviewTab = () => (
    <>
      {/* Account Information */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="info" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Account Information</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.infoRow}>
            <Typography style={styles.infoLabel}>Role:</Typography>
            <Typography style={styles.infoValue}>
              {userDetails ? UserRoleList[userDetails.role] : 'N/A'}
            </Typography>
          </View>
          {userDetails?.first_name && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>First Name:</Typography>
              <Typography style={styles.infoValue}>{userDetails.first_name}</Typography>
            </View>
          )}
          {userDetails?.last_name && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>Last Name:</Typography>
              <Typography style={styles.infoValue}>{userDetails.last_name}</Typography>
            </View>
          )}
          {userDetails?.email && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>Email:</Typography>
              <Typography style={styles.infoValue}>{userDetails.email}</Typography>
            </View>
          )}
          {userDetails?.phone_number && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>Phone:</Typography>
              <Typography style={styles.infoValue}>{userDetails.phone_number}</Typography>
            </View>
          )}
          {workExperience && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>Work Experience:</Typography>
              <Typography style={styles.infoValue}>{workExperience} years</Typography>
            </View>
          )}
          {education && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>Education:</Typography>
              <Typography style={styles.infoValue}>
                {EducationLevelLabels[education as keyof typeof EducationLevelLabels] || education}
              </Typography>
            </View>
          )}
        </View>
      </View>


      {/* Work Location */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="map-pin" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Work Location</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Preferred Work Location</Typography>
            <TextInput
              style={styles.input}
              value={workLocation}
              onChangeText={setWorkLocation}
              placeholder="Enter your preferred work location"
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdateWorkLocation}
              disabled={isUpdatingLocation}
              activeOpacity={0.8}>
              {isUpdatingLocation ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Feather name="save" size={16} color="#fff" />
                  <Typography style={styles.updateButtonText}>Update Location</Typography>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Identity Document */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="shield" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Identity Document</Typography>
        </View>
        <View style={styles.sectionContent}>
          <Typography style={styles.descriptionText}>
            Upload a government-issued ID for verification (URL or file identifier)
          </Typography>
          <View style={styles.inputGroup}>
            <TextInput
              style={styles.input}
              value={identityDocument}
              onChangeText={setIdentityDocument}
              placeholder="Document URL or identifier"
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdateIdentity}
              disabled={isUpdatingIdentity}
              activeOpacity={0.8}>
              {isUpdatingIdentity ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Feather name="save" size={16} color="#fff" />
                  <Typography style={styles.updateButtonText}>Update</Typography>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Personal Info */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderLeft}>
            <View style={styles.sectionIconContainer}>
              <Feather name="user" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Personal Info</Typography>
          </View>
          <TouchableOpacity activeOpacity={0.7}>
            <Feather name="edit-2" size={16} color="#6B7280" />
          </TouchableOpacity>
        </View>
        <View style={styles.sectionContent}>
          {profileData?.location && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>Location:</Typography>
              <Typography style={styles.infoValue}>{profileData.location}</Typography>
            </View>
          )}
          <View style={styles.infoRow}>
            <Typography style={styles.infoLabel}>Languages:</Typography>
            <Typography style={styles.infoValue}>
              {profileData?.languages || 'English'}
            </Typography>
          </View>
        </View>
      </View>

      {/* Job History on WorkNow */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionHeaderLeft}>
            <View style={styles.sectionIconContainer}>
              <Feather name="briefcase" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Job History on WorkNow</Typography>
          </View>
          <TouchableOpacity activeOpacity={0.7}>
            <Feather name="plus" size={16} color="#6B7280" />
          </TouchableOpacity>
        </View>
        <View style={styles.sectionContent}>
          {/* TODO: Fetch completed jobs from API */}
          <View style={styles.emptyContainer}>
            <Feather name="briefcase" size={48} color="#D1D5DB" />
            <Typography style={styles.emptyText}>No job history yet</Typography>
            <Typography style={styles.emptySubtext}>
              Your completed jobs will appear here
            </Typography>
          </View>
        </View>
      </View>

      {/* Rating Overview */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="star" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Rating Overview</Typography>
        </View>
        <View style={styles.sectionContent}>
          {/* TODO: Fetch ratings from API */}
          <View style={styles.ratingContainer}>
            <View style={styles.ratingBox}>
              <Typography style={styles.ratingValue}>0.0</Typography>
              <Typography style={styles.ratingLabel}>⭐ (0 Reviews)</Typography>
            </View>
            <View style={styles.ratingDistribution}>
              {[5, 4, 3, 2, 1].map(stars => (
                <View key={stars} style={styles.ratingRow}>
                  <Typography style={styles.ratingStars}>{stars}</Typography>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, {width: '0%'}]} />
                  </View>
                  <Typography style={styles.ratingPercent}>0%</Typography>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </>
  );

  const renderResumeTab = () => (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIconContainer}>
          <Feather name="file-text" size={20} color="#FCA311" />
        </View>
        <Typography style={styles.sectionTitle}>My Resumes</Typography>
      </View>
      <View style={styles.sectionContent}>
        <TouchableOpacity
          style={styles.uploadButton}
          onPress={handleResumeUpload}
          disabled={isUploadingResume}
          activeOpacity={0.8}>
          {isUploadingResume ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Feather name="upload" size={18} color="#fff" />
              <Typography style={styles.uploadButtonText}>Upload Resume</Typography>
            </>
          )}
        </TouchableOpacity>

        {isLoadingResumes ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#FCA311" />
          </View>
        ) : resumes && resumes.length > 0 ? (
          <View style={styles.resumesList}>
            {resumes.map((resume: Resume) => (
              <View key={resume._id} style={styles.resumeCard}>
                <View style={styles.resumeCardHeader}>
                  <View style={styles.resumeIconContainer}>
                    <Feather name="file" size={20} color="#FCA311" />
                  </View>
                  <View style={styles.resumeInfo}>
                    <Typography style={styles.resumeFileName} numberOfLines={1}>
                      {resume.fileName}
                    </Typography>
                    <Typography style={styles.resumeFileSize}>
                      {(resume.fileSize / 1024).toFixed(2)} KB •{' '}
                      {new Date(resume.uploadedAt).toLocaleDateString()}
                    </Typography>
                    {resume.isProcessed && (
                      <View style={styles.processedBadge}>
                        <Feather name="check-circle" size={12} color="#10B981" />
                        <Typography style={styles.processedText}>Processed</Typography>
                      </View>
                    )}
                  </View>
                </View>
                <View style={styles.resumeActions}>
                  {resume.fileUrl && (
                    <TouchableOpacity
                      style={styles.resumeActionButton}
                      onPress={() => Linking.openURL(resume.fileUrl)}
                      activeOpacity={0.7}>
                      <Feather name="eye" size={16} color="#FCA311" />
                      <Typography style={styles.resumeActionText}>View</Typography>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[styles.resumeActionButton, styles.deleteButton]}
                    onPress={() => handleDeleteResume(resume._id)}
                    disabled={isDeletingResume}
                    activeOpacity={0.7}>
                    {isDeletingResume ? (
                      <ActivityIndicator size="small" color="#EF4444" />
                    ) : (
                      <>
                        <Feather name="trash-2" size={16} color="#EF4444" />
                        <Typography style={[styles.resumeActionText, styles.deleteText]}>
                          Delete
                        </Typography>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Feather name="file-text" size={64} color="#D1D5DB" />
            <Typography style={styles.emptyText}>No resumes uploaded</Typography>
            <Typography style={styles.emptySubtext}>
              Upload your resume to help employers find you
            </Typography>
          </View>
        )}
      </View>
    </View>
  );

  const renderSkillsTab = () => (
    <>
      {/* Work Experience */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="briefcase" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Work Experience</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Years of Experience</Typography>
            <TextInput
              style={styles.input}
              value={workExperience}
              onChangeText={setWorkExperience}
              placeholder="Enter years of experience"
              keyboardType="numeric"
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdateWorkExperience}
              disabled={isUpdatingExperience}
              activeOpacity={0.8}>
              {isUpdatingExperience ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Feather name="save" size={16} color="#fff" />
                  <Typography style={styles.updateButtonText}>Update</Typography>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Education */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="book" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Education</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Education Level</Typography>
            <CustomDropdown
              placeholder="Select Education Level"
              items={educationOptions}
              value={education}
              onValueChange={setEducation}
              style={styles.dropdown}
            />
            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdateEducation}
              disabled={isUpdatingEducation}
              activeOpacity={0.8}>
              {isUpdatingEducation ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Feather name="save" size={16} color="#fff" />
                  <Typography style={styles.updateButtonText}>Update</Typography>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Skills */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="award" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Skills</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.inputGroup}>
            <Typography style={styles.inputLabel}>Add Skills</Typography>
            <View style={styles.skillInputRow}>
              <TextInput
                style={[styles.input, styles.skillInput]}
                value={skillInput}
                onChangeText={setSkillInput}
                placeholder="Enter a skill"
                placeholderTextColor="#9CA3AF"
                onSubmitEditing={handleAddSkill}
              />
              <TouchableOpacity
                style={styles.addSkillButton}
                onPress={handleAddSkill}
                activeOpacity={0.8}>
                <Feather name="plus" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
            {skills.length > 0 && (
              <View style={styles.skillsContainer}>
                {skills.map((skill, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.skillTag}
                    onPress={() => handleRemoveSkill(skill)}
                    activeOpacity={0.7}>
                    <Typography style={styles.skillText}>{skill}</Typography>
                    <Feather name="x" size={14} color="#fff" style={styles.skillRemoveIcon} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdateAvailability}
              disabled={isUpdatingAvailability}
              activeOpacity={0.8}>
              {isUpdatingAvailability ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Feather name="save" size={16} color="#fff" />
                  <Typography style={styles.updateButtonText}>Update Skills</Typography>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </>
  );

  const renderPreferencesTab = () => (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIconContainer}>
          <Feather name="settings" size={20} color="#FCA311" />
        </View>
        <Typography style={styles.sectionTitle}>Work Preferences</Typography>
      </View>
      <View style={styles.sectionContent}>
        <View style={styles.inputGroup}>
          <Typography style={styles.inputLabel}>Preferred Work Location</Typography>
          <TextInput
            style={styles.input}
            value={workLocation}
            onChangeText={setWorkLocation}
            placeholder="Enter your preferred work location"
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity
            style={styles.updateButton}
            onPress={handleUpdateWorkLocation}
            disabled={isUpdatingLocation}
            activeOpacity={0.8}>
            {isUpdatingLocation ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Feather name="save" size={16} color="#fff" />
                <Typography style={styles.updateButtonText}>Update Location</Typography>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderListerOverview = () => (
    <>
      {/* Account Information */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconContainer}>
            <Feather name="info" size={20} color="#FCA311" />
          </View>
          <Typography style={styles.sectionTitle}>Account Information</Typography>
        </View>
        <View style={styles.sectionContent}>
          <View style={styles.infoRow}>
            <Typography style={styles.infoLabel}>Role:</Typography>
            <Typography style={styles.infoValue}>
              {userDetails ? UserRoleList[userDetails.role] : 'N/A'}
            </Typography>
          </View>
          {userDetails?.first_name && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>First Name:</Typography>
              <Typography style={styles.infoValue}>{userDetails.first_name}</Typography>
            </View>
          )}
          {userDetails?.last_name && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>Last Name:</Typography>
              <Typography style={styles.infoValue}>{userDetails.last_name}</Typography>
            </View>
          )}
          {userDetails?.email && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>Email:</Typography>
              <Typography style={styles.infoValue}>{userDetails.email}</Typography>
            </View>
          )}
          {userDetails?.phone_number && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>Phone:</Typography>
              <Typography style={styles.infoValue}>{userDetails.phone_number}</Typography>
            </View>
          )}
          {profileData?.location && (
            <View style={styles.infoRow}>
              <Typography style={styles.infoLabel}>Location:</Typography>
              <Typography style={styles.infoValue}>{profileData.location}</Typography>
            </View>
          )}
        </View>
      </View>

      {/* Business Information */}
      {profileData?.location && (
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="building" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Business Information</Typography>
          </View>
          <View style={styles.sectionContent}>
            {profileData.location && (
              <View style={styles.infoRow}>
                <Typography style={styles.infoLabel}>Business Location:</Typography>
                <Typography style={styles.infoValue}>{profileData.location}</Typography>
              </View>
            )}
          </View>
        </View>
      )}
    </>
  );

  // Render profile content
  const renderProfileContent = () => (
    <>
        {/* Profile Header */}
        <View style={styles.headerCard}>
          <View style={styles.avatarContainer}>
            <Typography style={styles.avatarText}>
              {userDetails?.first_name?.charAt(0)?.toUpperCase() || 'U'}
            </Typography>
          </View>
          <View style={styles.userInfo}>
            <Typography style={styles.userName}>
              {`${userDetails?.first_name ?? ''} ${userDetails?.last_name ?? ''}`.trim() ||
                'User'}
            </Typography>
            <Typography style={styles.userRole}>
              {userDetails ? UserRoleList[userDetails.role] : 'User'}
            </Typography>
            {profileData?.createdAt && (
              <Typography style={styles.userJoined}>
                Joined {new Date(profileData.createdAt).getFullYear()}
              </Typography>
            )}
            <Typography style={styles.userEmail}>{userDetails?.email ?? 'N/A'}</Typography>
            {userDetails?.phone_number && (
              <Typography style={styles.userPhone}>{userDetails.phone_number}</Typography>
            )}
          </View>
        </View>

        {/* Tabs - Only show for Seekers */}
        {isSeeker && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsContainer}>
            {seekerTabs.map(tab => (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabButton, activeTab === tab.id && styles.activeTabButton]}
                onPress={() => setActiveTab(tab.id)}
                activeOpacity={0.7}>
                <Typography
                  style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}>
                  {tab.label}
                </Typography>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Tab Content - Role-based */}
        {isSeeker && (
          <>
            {activeTab === 'overview' && renderOverviewTab()}
            {activeTab === 'resume' && renderResumeTab()}
            {activeTab === 'skills' && renderSkillsTab()}
            {activeTab === 'preferences' && renderPreferencesTab()}
          </>
        )}

        {/* Lister Overview - Simplified */}
        {isLister && renderListerOverview()}

        {/* Quick Links */}
        {isSeeker && (
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Feather name="link" size={20} color="#FCA311" />
              </View>
              <Typography style={styles.sectionTitle}>Quick Links</Typography>
            </View>
            <View style={styles.sectionContent}>
              {/* Saved Searches */}
              <TouchableOpacity
                style={styles.actionRow}
                activeOpacity={0.7}
                onPress={() => {
                  const parent = navigation.getParent();
                  if (parent) {
                    parent.navigate('SavedSearches');
                  } else {
                    navigation.navigate('SavedSearches');
                  }
                }}>
                <View style={styles.actionIconContainer}>
                  <Feather name="bookmark" size={18} color="#FCA311" />
                </View>
                <Typography style={styles.actionLabel}>Saved Searches</Typography>
                <Feather name="chevron-right" size={18} color="#9CA3AF" />
              </TouchableOpacity>

              {/* Notifications */}
              <TouchableOpacity
                style={styles.actionRow}
                activeOpacity={0.7}
                onPress={() => {
                  const parent = navigation.getParent();
                  if (parent) {
                    parent.navigate('Notifications');
                  } else {
                    navigation.navigate('Notifications');
                  }
                }}>
                <View style={styles.actionIconContainer}>
                  <Feather name="bell" size={18} color="#FCA311" />
                </View>
                <Typography style={styles.actionLabel}>Notifications</Typography>
                <Feather name="chevron-right" size={18} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Account Actions */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconContainer}>
              <Feather name="settings" size={20} color="#FCA311" />
            </View>
            <Typography style={styles.sectionTitle}>Account Actions</Typography>
          </View>
          <View style={styles.sectionContent}>
            {/* Update Profile */}
            <TouchableOpacity
              style={styles.actionRow}
              activeOpacity={0.7}
              onPress={() => {
                // Navigate to UpdateProfile in parent stack navigator
                const parent = navigation.getParent();
                if (parent) {
                  // We're in tabs, navigate via parent stack
                  parent.navigate('UpdateProfile');
                } else {
                  // Direct navigation if accessed from stack
                  navigation.navigate('UpdateProfile');
                }
              }}>
              <View style={styles.actionIconContainer}>
                <Feather name="user" size={18} color="#FCA311" />
              </View>
              <Typography style={styles.actionLabel}>Update Profile</Typography>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Delete Account */}
            <TouchableOpacity
              style={styles.actionRow}
              activeOpacity={0.7}
              onPress={handleDeleteAccount}>
              <View style={[styles.actionIconContainer, styles.destructiveIconContainer]}>
                <MaterialCommunityIcons name="delete-outline" size={18} color="#EF4444" />
              </View>
              <Typography style={[styles.actionLabel, styles.destructiveLabel]}>
                Delete Account
              </Typography>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </TouchableOpacity>

            {/* Logout */}
            <TouchableOpacity style={styles.actionRow} activeOpacity={0.7} onPress={handleLogout}>
              <View style={styles.actionIconContainer}>
                <Feather name="log-out" size={18} color="#6B7280" />
              </View>
              <Typography style={styles.actionLabel}>Logout</Typography>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
        </View>
    </>
  );

  // If seeker, always use SeekerHeaderWrapper for consistent header
  if (isSeeker) {
    return (
      <>
        <SeekerHeaderWrapper
          headerTitle="Your Profile"
          leftIcon={shouldShowBackButton ? undefined : "user"}
          showBackButton={shouldShowBackButton}
          showNotification={true}
          showProfileIcon={false}>
          <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scrollContent, {paddingBottom: tabBarHeight + 32}]}>
            <View style={styles.content}>
              {renderProfileContent()}
            </View>
          </ScrollView>
        </SeekerHeaderWrapper>

        {/* Confirmation Dialogs */}
        <ConfirmationDialog
          visible={deleteAccountDialog.visible}
          onClose={deleteAccountDialog.hideConfirmation}
          onConfirm={deleteAccountDialog.handleConfirm}
          title={deleteAccountDialog.options?.title || ''}
          message={deleteAccountDialog.options?.message || ''}
          confirmText={deleteAccountDialog.options?.confirmText}
          cancelText={deleteAccountDialog.options?.cancelText}
          variant={deleteAccountDialog.options?.variant}
          icon={deleteAccountDialog.options?.icon}
          loading={deleteAccountDialog.loading}
        />
        <ConfirmationDialog
          visible={logoutDialog.visible}
          onClose={logoutDialog.hideConfirmation}
          onConfirm={logoutDialog.handleConfirm}
          title={logoutDialog.options?.title || ''}
          message={logoutDialog.options?.message || ''}
          confirmText={logoutDialog.options?.confirmText}
          cancelText={logoutDialog.options?.cancelText}
          variant={logoutDialog.options?.variant}
          icon={logoutDialog.options?.icon}
          loading={logoutDialog.loading}
        />
      </>
    );
  }

  // For Lister, use DrawerHeaderWrapper
  return (
    <>
      <DrawerHeaderWrapper 
        headerTitle="Profile" 
        leftIcon={shouldShowBackButton ? undefined : "user"} 
        showBackButton={shouldShowBackButton}
        showProfileIcon={false}>
        <ScrollView
          style={styles.container}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, {paddingBottom: 32}]}>
          <View style={styles.content}>
            {renderProfileContent()}
          </View>
        </ScrollView>
      </DrawerHeaderWrapper>

      {/* Confirmation Dialogs */}
      <ConfirmationDialog
        visible={deleteAccountDialog.visible}
        onClose={deleteAccountDialog.hideConfirmation}
        onConfirm={deleteAccountDialog.handleConfirm}
        title={deleteAccountDialog.options?.title || ''}
        message={deleteAccountDialog.options?.message || ''}
        confirmText={deleteAccountDialog.options?.confirmText}
        cancelText={deleteAccountDialog.options?.cancelText}
        variant={deleteAccountDialog.options?.variant}
        icon={deleteAccountDialog.options?.icon}
        loading={deleteAccountDialog.loading}
      />
      <ConfirmationDialog
        visible={logoutDialog.visible}
        onClose={logoutDialog.hideConfirmation}
        onConfirm={logoutDialog.handleConfirm}
        title={logoutDialog.options?.title || ''}
        message={logoutDialog.options?.message || ''}
        confirmText={logoutDialog.options?.confirmText}
        cancelText={logoutDialog.options?.cancelText}
        variant={logoutDialog.options?.variant}
        icon={logoutDialog.options?.icon}
        loading={logoutDialog.loading}
      />
      <ConfirmationDialog
        visible={deleteResumeDialog.visible}
        onClose={deleteResumeDialog.hideConfirmation}
        onConfirm={deleteResumeDialog.handleConfirm}
        title={deleteResumeDialog.options?.title || ''}
        message={deleteResumeDialog.options?.message || ''}
        confirmText={deleteResumeDialog.options?.confirmText}
        cancelText={deleteResumeDialog.options?.cancelText}
        variant={deleteResumeDialog.options?.variant}
        icon={deleteResumeDialog.options?.icon}
        loading={deleteResumeDialog.loading}
      />
    </>
  );
}

/* ---------------- styles ---------------- */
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
  userInfo: {
    alignItems: 'center',
    width: '100%',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
    textAlign: 'center',
  },
  userRole: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
    textAlign: 'center',
  },
  userJoined: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 8,
    textAlign: 'center',
  },
  userEmail: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 4,
    textAlign: 'center',
  },
  userPhone: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    paddingRight: 8,
  },
  tabButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
  },
  activeTabButton: {
    backgroundColor: '#FCA311',
    borderColor: '#FCA311',
  },
  tabText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  activeTabText: {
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
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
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
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#fff',
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCA311',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 8,
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  skillInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  skillInput: {
    flex: 1,
    marginRight: 8,
    marginBottom: 0,
  },
  addSkillButton: {
    backgroundColor: '#FCA311',
    padding: 12,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 8,
  },
  skillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FCA311',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  skillText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  skillRemoveIcon: {
    marginLeft: 2,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCA311',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 8,
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resumesList: {
    gap: 12,
  },
  resumeCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  resumeCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  resumeIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  resumeInfo: {
    flex: 1,
  },
  resumeFileName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  resumeFileSize: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 6,
  },
  processedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 4,
  },
  processedText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
  },
  resumeActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  resumeActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA311',
    backgroundColor: '#fff',
    gap: 6,
    flex: 1,
  },
  deleteButton: {
    borderColor: '#EF4444',
  },
  resumeActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FCA311',
  },
  deleteText: {
    color: '#EF4444',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  actionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  destructiveIconContainer: {
    backgroundColor: '#FEF2F2',
  },
  actionLabel: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
    flex: 1,
  },
  destructiveLabel: {
    color: '#EF4444',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 8,
  },
  centerContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  ratingBox: {
    alignItems: 'center',
    marginRight: 20,
    minWidth: 100,
  },
  ratingValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  ratingLabel: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  ratingDistribution: {
    flex: 1,
    paddingLeft: 20,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  ratingStars: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
    width: 20,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    backgroundColor: '#FCA311',
    borderRadius: 4,
  },
  ratingPercent: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    width: 35,
    textAlign: 'right',
  },
  dropdown: {
    marginBottom: 12,
  },
});
