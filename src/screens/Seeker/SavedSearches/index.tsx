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
} from 'react-native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import Typography from '@/components/ui/Typography';
import CustomButton from '@/components/ui/CustomButton';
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
  const tabBarHeight = useBottomTabBarHeight();
  const [showCreateModal, setShowCreateModal] = useState(false);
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

  const handleCreate = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter a name for your saved search');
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
      Alert.alert('Success', 'Saved search created successfully');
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
      Alert.alert('Error', error?.data?.message || 'Failed to create saved search');
    }
  };

  const handleDelete = (searchId: string) => {
    Alert.alert(
      'Delete Saved Search',
      'Are you sure you want to delete this saved search?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSearch(searchId).unwrap();
              Alert.alert('Success', 'Saved search deleted successfully');
              refetch();
            } catch (error: any) {
              Alert.alert('Error', error?.data?.message || 'Failed to delete');
            }
          },
        },
      ],
    );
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
      Alert.alert('Error', error?.data?.message || 'Failed to update');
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
      <View style={styles.cardHeader}>
        <Typography style={styles.cardTitle}>{item.name}</Typography>
        <TouchableOpacity onPress={() => handleDelete(item._id)}>
          <Feather name="trash-2" size={20} color="#F44336" />
        </TouchableOpacity>
      </View>

      <View style={styles.criteriaContainer}>
        {item.searchCriteria.location && (
          <InfoRow label="Location" value={item.searchCriteria.location} />
        )}
        {item.searchCriteria.jobType && (
          <InfoRow
            label="Job Type"
            value={
              JobTypeLabels[
                item.searchCriteria.jobType as keyof typeof JobTypeLabels
              ] || item.searchCriteria.jobType
            }
          />
        )}
        {item.searchCriteria.industry && (
          <InfoRow
            label="Industry"
            value={
              IndustryLabels[
                item.searchCriteria.industry as keyof typeof IndustryLabels
              ] || item.searchCriteria.industry
            }
          />
        )}
        {item.searchCriteria.payRange && (
          <InfoRow
            label="Pay Range"
            value={`$${item.searchCriteria.payRange.min || 0} - $${
              item.searchCriteria.payRange.max || '∞'
            }`}
          />
        )}
        {item.searchCriteria.skills && item.searchCriteria.skills.length > 0 && (
          <View style={styles.skillsContainer}>
            <Typography style={styles.label}>Skills:</Typography>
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

      <View style={styles.cardFooter}>
        <TouchableOpacity
          style={styles.notificationToggle}
          onPress={() => handleToggleNotifications(item)}>
          <Feather
            name={item.notificationsEnabled ? 'bell' : 'bell-off'}
            size={16}
            color={item.notificationsEnabled ? '#FCA311' : '#999'}
          />
          <Typography
            style={[
              styles.notificationText,
              {color: item.notificationsEnabled ? '#FCA311' : '#999'},
            ]}>
            {item.notificationsEnabled ? 'Alerts On' : 'Alerts Off'}
          </Typography>
        </TouchableOpacity>
        <Typography style={styles.dateText}>
          {formatDate(item.createdAt)}
        </Typography>
      </View>
    </View>
  );

  return (
    <SeekerHeaderWrapper headerTitle="Saved Searches">
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Typography style={styles.heading}>Your Saved Searches</Typography>
          <CustomButton
            title="+ New Search"
            onPress={() => setShowCreateModal(true)}
            style={styles.createButton}
          />
        </View>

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
                <Feather name="bookmark" size={48} color="#ccc" />
                <Typography style={styles.emptyText}>
                  No saved searches yet
                </Typography>
                <CustomButton
                  title="Create Your First Search"
                  onPress={() => setShowCreateModal(true)}
                  style={styles.createButton}
                />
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
                <Typography style={styles.modalTitle}>Create Saved Search</Typography>
                <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                  <Feather name="x" size={24} color="#333" />
                </TouchableOpacity>
              </View>

              <View style={styles.formContainer}>
                <View style={styles.inputGroup}>
                  <Typography style={styles.inputLabel}>Search Name *</Typography>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g., Part-time jobs in NYC"
                    value={formData.name}
                    onChangeText={text => setFormData({...formData, name: text})}
                    placeholderTextColor="#999"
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
                    placeholderTextColor="#999"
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
                    placeholderTextColor="#999"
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
                    placeholderTextColor="#999"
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
                      placeholderTextColor="#999"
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
                      placeholderTextColor="#999"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Typography style={styles.inputLabel}>Skills</Typography>
                  <View style={styles.skillInputRow}>
                    <TextInput
                      style={[styles.input, {flex: 1, marginRight: 8}]}
                      placeholder="Add a skill"
                      value={skillInput}
                      onChangeText={setSkillInput}
                      onSubmitEditing={handleAddSkill}
                      placeholderTextColor="#999"
                    />
                    <TouchableOpacity
                      style={styles.addSkillButton}
                      onPress={handleAddSkill}>
                      <Feather name="plus" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                  {formData.skills.length > 0 && (
                    <View style={styles.skillsList}>
                      {formData.skills.map((skill, index) => (
                        <View key={index} style={styles.skillTag}>
                          <Typography style={styles.skillText}>{skill}</Typography>
                          <TouchableOpacity
                            onPress={() => handleRemoveSkill(skill)}
                            style={styles.removeSkillButton}>
                            <Feather name="x" size={14} color="#fff" />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.modalActions}>
                <CustomButton
                  title="Save Search"
                  onPress={handleCreate}
                  style={styles.saveButton}
                  loading={isCreating}
                />
                <CustomButton
                  title="Cancel"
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
                  style={styles.cancelButton}
                />
              </View>
            </View>
          </View>
        </Modal>
      </View>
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
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  heading: {
    fontSize: 20,
    fontWeight: '600',
    color: '#15443F',
  },
  createButton: {
    backgroundColor: '#FCA311',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#15443F',
    flex: 1,
  },
  criteriaContainer: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#333',
    fontWeight: '400',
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  skillText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    marginRight: 6,
  },
  removeSkillButton: {
    marginLeft: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E8E8E8',
  },
  notificationToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  notificationText: {
    fontSize: 12,
    fontWeight: '500',
  },
  dateText: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    marginBottom: 24,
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
    padding: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#15443F',
  },
  formContainer: {
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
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
    padding: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#FCA311',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#E8E8E8',
  },
});

export default SavedSearches;

