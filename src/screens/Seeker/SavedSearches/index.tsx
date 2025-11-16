import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import {showSuccessToast, showErrorToast} from '@/utils/toast';
import ConfirmationDialog from '@/components/ui/ConfirmationDialog';
import {useConfirmationDialog} from '@/hooks/useConfirmationDialog';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {useNavigation} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';
import InfoRow from '@/components/ui/InfoRow';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import {
  useGetSavedSearchesQuery,
  useCreateSavedSearchMutation,
  useUpdateSavedSearchMutation,
  useDeleteSavedSearchMutation,
} from '@/services/savedSearch.service';
import {SavedSearch} from '@/types/savedSearch';
import {formatDate} from '@/utils/functions';
import {IndustryLabels, JobTypeLabels} from '@/types/app';

const SavedSearches: React.FC = () => {
  const navigation = useNavigation();
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Check if we're in tabs navigator
  const parentState = navigation.getParent()?.getState();
  const isInTabs = parentState?.type === 'tab';
  
  // Get tab bar height - use Platform constant as fallback
  const DEFAULT_TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 85 : 65;
  
  // Always call hook unconditionally (React requirement)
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
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    jobType: '',
    industry: '',
    minPay: '',
    maxPay: '',
    skills: [] as string[],
  });
  const [skillInput, setSkillInput] = useState('');

  const {data, isLoading, refetch} = useGetSavedSearchesQuery({
    page: 1,
    limit: 50,
  });
  const [createSearch, {isLoading: isCreating}] =
    useCreateSavedSearchMutation();
  const [updateSearch, {isLoading: isUpdating}] =
    useUpdateSavedSearchMutation();
  const [deleteSearch, {isLoading: isDeleting}] =
    useDeleteSavedSearchMutation();
  const deleteDialog = useConfirmationDialog();

  const handleCreate = async () => {
    if (!formData.name.trim()) {
      showErrorToast('Validation Error', 'Please enter a name for your saved search');
      return;
    }

    try {
      const payload: any = {
        name: formData.name,
        searchCriteria: {},
      };

      if (formData.location) payload.searchCriteria.location = formData.location;
      if (formData.jobType) payload.searchCriteria.jobType = formData.jobType;
      if (formData.industry)
        payload.searchCriteria.industry = formData.industry;
      if (formData.minPay || formData.maxPay) {
        payload.searchCriteria.payRange = {
          min: formData.minPay ? parseFloat(formData.minPay) : undefined,
          max: formData.maxPay ? parseFloat(formData.maxPay) : undefined,
        };
      }
      if (formData.skills.length > 0)
        payload.searchCriteria.skills = formData.skills;

      await createSearch(payload).unwrap();
      showSuccessToast('Saved search created successfully');
      setShowCreateModal(false);
      setFormData({
        name: '',
        location: '',
        jobType: '',
        industry: '',
        minPay: '',
        maxPay: '',
        skills: [],
      });
      refetch();
    } catch (error: any) {
      showErrorToast('Failed to create saved search', error);
    }
  };

  const handleDelete = (searchId: string) => {
    deleteDialog.showConfirmation({
      title: 'Delete Saved Search',
      message: 'Are you sure you want to delete this saved search?',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
      icon: 'trash-2',
      onConfirm: async () => {
        try {
          await deleteSearch(searchId).unwrap();
          showSuccessToast('Saved search deleted successfully');
          refetch();
        } catch (error: any) {
          showErrorToast('Failed to delete saved search', error);
        }
      },
    });
  };

  const handleToggleNotifications = async (search: SavedSearch) => {
    try {
      await updateSearch({
        searchId: search._id,
        payload: {
          notificationsEnabled: !search.notificationsEnabled,
        },
      }).unwrap();
      refetch();
    } catch (error: any) {
      showErrorToast('Failed to update saved search', error);
    }
  };

  const handleAddSkill = () => {
    if (!skillInput.trim()) return;
    if (!formData.skills.includes(skillInput.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, skillInput.trim()],
      });
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(s => s !== skill),
    });
  };

  const renderItem = ({item}: {item: SavedSearch}) => (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View style={styles.searchIconContainer}>
          <Feather name="search" size={20} color="#FCA311" />
        </View>
        <View style={styles.titleContainer}>
          <Typography style={styles.cardTitle} numberOfLines={2}>
            {item.name}
          </Typography>
        </View>
        <TouchableOpacity
          onPress={() => handleDelete(item._id)}
          style={styles.deleteButton}
          activeOpacity={0.7}>
          <Feather name="trash-2" size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Criteria */}
      <View style={styles.criteriaContainer}>
        {item.searchCriteria.location && (
          <View style={styles.criteriaRow}>
            <View style={styles.criteriaIconContainer}>
              <Feather name="map-pin" size={16} color="#6B7280" />
            </View>
            <InfoRow label="Location" value={item.searchCriteria.location} />
          </View>
        )}
        {item.searchCriteria.jobType && (
          <View style={styles.criteriaRow}>
            <View style={styles.criteriaIconContainer}>
              <Feather name="briefcase" size={16} color="#6B7280" />
            </View>
            <InfoRow
              label="Job Type"
              value={
                JobTypeLabels[
                  item.searchCriteria.jobType as keyof typeof JobTypeLabels
                ] || item.searchCriteria.jobType
              }
            />
          </View>
        )}
        {item.searchCriteria.industry && (
          <View style={styles.criteriaRow}>
            <View style={styles.criteriaIconContainer}>
              <Feather name="building" size={16} color="#6B7280" />
            </View>
            <InfoRow
              label="Industry"
              value={
                IndustryLabels[
                  item.searchCriteria.industry as keyof typeof IndustryLabels
                ] || item.searchCriteria.industry
              }
            />
          </View>
        )}
        {item.searchCriteria.payRange && (
          <View style={styles.criteriaRow}>
            <View style={styles.criteriaIconContainer}>
              <Feather name="dollar-sign" size={16} color="#6B7280" />
            </View>
            <InfoRow
              label="Pay Range"
              value={`$${item.searchCriteria.payRange.min || 0} - $${
                item.searchCriteria.payRange.max || '∞'
              }`}
            />
          </View>
        )}
        {item.searchCriteria.skills && item.searchCriteria.skills.length > 0 && (
          <View style={styles.skillsContainer}>
            <Typography style={styles.skillsLabel}>Skills:</Typography>
            <View style={styles.skillsList}>
              {item.searchCriteria.skills.map((skill, index) => (
                <View key={index} style={styles.skillTag}>
                  <Typography style={styles.skillText}>{skill}</Typography>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>

      {/* Footer */}
      <View style={styles.cardFooter}>
        <TouchableOpacity
          style={styles.notificationToggle}
          onPress={() => handleToggleNotifications(item)}
          activeOpacity={0.7}>
          <View
            style={[
              styles.notificationIconContainer,
              item.notificationsEnabled && styles.notificationIconActive,
            ]}>
            <Feather
              name={item.notificationsEnabled ? 'bell' : 'bell-off'}
              size={16}
              color={item.notificationsEnabled ? '#fff' : '#9CA3AF'}
            />
          </View>
          <Typography
            style={[
              styles.notificationText,
              item.notificationsEnabled && styles.notificationTextActive,
            ]}>
            {item.notificationsEnabled ? 'Alerts On' : 'Alerts Off'}
          </Typography>
        </TouchableOpacity>
        <View style={styles.dateContainer}>
          <Feather name="calendar" size={14} color="#9CA3AF" />
          <Typography style={styles.dateText}>
            {formatDate(item.createdAt)}
          </Typography>
        </View>
      </View>
    </View>
  );

  return (
    <>
      <SeekerHeaderWrapper 
      headerTitle="Saved Searches"
      leftIcon="search"
      showBackButton={true}
      showNotification={false}>
      <View style={styles.container}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <Typography style={styles.heading}>Your Saved Searches</Typography>
          <Typography style={styles.subHeading}>
            Save your job search criteria for quick access
          </Typography>
        </View>

        {/* Create Button */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
          activeOpacity={0.8}>
          <Feather name="plus-circle" size={20} color="#fff" />
          <Typography style={styles.createButtonText}>New Search</Typography>
        </TouchableOpacity>

        {/* Count */}
        <View style={styles.countContainer}>
          <Typography style={styles.countText}>
            {data?.searches?.length || 0}{' '}
            {data?.searches?.length === 1 ? 'Search' : 'Searches'}
          </Typography>
        </View>

        {/* List */}
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#FCA311" />
          </View>
        ) : (
          <FlatList
            data={data?.searches || []}
            keyExtractor={item => item._id}
            renderItem={renderItem}
            contentContainerStyle={[
              styles.listContent,
              {paddingBottom: tabBarHeight + 16},
            ]}
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
                onRefresh={refetch}
                colors={['#FCA311']}
                tintColor="#FCA311"
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Feather name="bookmark" size={64} color="#D1D5DB" />
                <Typography style={styles.emptyText}>
                  No saved searches yet
                </Typography>
                <Typography style={styles.emptySubtext}>
                  Create a saved search to get notified about matching jobs
                </Typography>
                <TouchableOpacity
                  style={styles.emptyButton}
                  onPress={() => setShowCreateModal(true)}
                  activeOpacity={0.8}>
                  <Feather name="plus" size={18} color="#fff" />
                  <Typography style={styles.emptyButtonText}>
                    Create Your First Search
                  </Typography>
                </TouchableOpacity>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* Create Modal */}
        <Modal
          visible={showCreateModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowCreateModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <View style={styles.modalHeaderLeft}>
                  <View style={styles.modalIconContainer}>
                    <Feather name="search" size={20} color="#FCA311" />
                  </View>
                  <Typography style={styles.modalTitle}>Create Saved Search</Typography>
                </View>
                <TouchableOpacity
                  onPress={() => setShowCreateModal(false)}
                  style={styles.closeButton}
                  activeOpacity={0.7}>
                  <Feather name="x" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.modalScrollView}
                showsVerticalScrollIndicator={false}>
                <View style={styles.formContainer}>
                  <View style={styles.inputGroup}>
                    <Typography style={styles.inputLabel}>Search Name *</Typography>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g., Part-time jobs in NYC"
                      value={formData.name}
                      onChangeText={text => setFormData({...formData, name: text})}
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Typography style={styles.inputLabel}>Location</Typography>
                    <TextInput
                      style={styles.input}
                      placeholder="City or region"
                      value={formData.location}
                      onChangeText={text =>
                        setFormData({...formData, location: text})
                      }
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Typography style={styles.inputLabel}>Job Type</Typography>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g., part-time"
                      value={formData.jobType}
                      onChangeText={text =>
                        setFormData({...formData, jobType: text})
                      }
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Typography style={styles.inputLabel}>Industry</Typography>
                    <TextInput
                      style={styles.input}
                      placeholder="e.g., hospitality"
                      value={formData.industry}
                      onChangeText={text =>
                        setFormData({...formData, industry: text})
                      }
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>

                  <View style={styles.rowInputs}>
                    <View style={[styles.inputGroup, {flex: 1, marginRight: 8}]}>
                      <Typography style={styles.inputLabel}>Min Pay</Typography>
                      <TextInput
                        style={styles.input}
                        placeholder="0"
                        keyboardType="numeric"
                        value={formData.minPay}
                        onChangeText={text =>
                          setFormData({...formData, minPay: text})
                        }
                        placeholderTextColor="#9CA3AF"
                      />
                    </View>
                    <View style={[styles.inputGroup, {flex: 1, marginLeft: 8}]}>
                      <Typography style={styles.inputLabel}>Max Pay</Typography>
                      <TextInput
                        style={styles.input}
                        placeholder="No limit"
                        keyboardType="numeric"
                        value={formData.maxPay}
                        onChangeText={text =>
                          setFormData({...formData, maxPay: text})
                        }
                        placeholderTextColor="#9CA3AF"
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Typography style={styles.inputLabel}>Skills</Typography>
                    <View style={styles.skillInputRow}>
                      <TextInput
                        style={[styles.input, {flex: 1, marginRight: 8}]}
                        placeholder="Add a skill and press Enter"
                        value={skillInput}
                        onChangeText={setSkillInput}
                        onSubmitEditing={handleAddSkill}
                        placeholderTextColor="#9CA3AF"
                      />
                      <TouchableOpacity
                        style={styles.addSkillButton}
                        onPress={handleAddSkill}
                        activeOpacity={0.8}>
                        <Feather name="plus" size={18} color="#fff" />
                      </TouchableOpacity>
                    </View>
                    {formData.skills.length > 0 && (
                      <View style={styles.skillsList}>
                        {formData.skills.map((skill, index) => (
                          <TouchableOpacity
                            key={index}
                            style={styles.skillTag}
                            onPress={() => handleRemoveSkill(skill)}
                            activeOpacity={0.7}>
                            <Typography style={styles.skillText}>{skill}</Typography>
                            <Feather name="x" size={12} color="#fff" style={styles.skillRemoveIcon} />
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              </ScrollView>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setShowCreateModal(false);
                    setFormData({
                      name: '',
                      location: '',
                      jobType: '',
                      industry: '',
                      minPay: '',
                      maxPay: '',
                      skills: [],
                    });
                  }}
                  activeOpacity={0.8}>
                  <Typography style={styles.cancelButtonText}>Cancel</Typography>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleCreate}
                  activeOpacity={0.8}
                  disabled={isCreating}>
                  {isCreating ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Feather name="save" size={18} color="#fff" />
                      <Typography style={styles.saveButtonText}>Save Search</Typography>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </SeekerHeaderWrapper>
      <ConfirmationDialog
        visible={deleteDialog.visible}
        onClose={deleteDialog.hideConfirmation}
        onConfirm={deleteDialog.handleConfirm}
        title={deleteDialog.options?.title || ''}
        message={deleteDialog.options?.message || ''}
        confirmText={deleteDialog.options?.confirmText}
        cancelText={deleteDialog.options?.cancelText}
        variant={deleteDialog.options?.variant}
        icon={deleteDialog.options?.icon}
        loading={deleteDialog.loading}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: Dimensions.get('window').width < 375 ? 12 : 16,
  },
  headerSection: {
    marginBottom: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  subHeading: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '400',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCA311',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#FCA311',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    gap: 8,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  countContainer: {
    marginBottom: 12,
  },
  countText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingTop: 8,
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  searchIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  deleteButton: {
    padding: 4,
    marginLeft: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 16,
  },
  criteriaContainer: {
    marginBottom: 16,
  },
  criteriaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  criteriaIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FCA311',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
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
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  notificationToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notificationIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationIconActive: {
    backgroundColor: '#FCA311',
  },
  notificationText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
  },
  notificationTextActive: {
    color: '#FCA311',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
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
    marginBottom: 24,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCA311',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  modalIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF7E6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: 0.3,
  },
  closeButton: {
    padding: 4,
  },
  modalScrollView: {
    flex: 1,
  },
  formContainer: {
    padding: 20,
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
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#fff',
  },
  rowInputs: {
    flexDirection: 'row',
  },
  skillInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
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
    gap: 8,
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
  },
  cancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SavedSearches;

