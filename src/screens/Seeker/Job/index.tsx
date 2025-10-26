import { StyleSheet, Text, View, TouchableOpacity, FlatList, Image } from 'react-native';
import React from 'react';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const jobs = [
  { id: '1', title: 'Warehouse Worker', name: 'Ethan Carter', rating: 4, reviews: 12, lastWorked: 'Jul 10, 2025' },
  { id: '2', title: 'Warehouse Worker', name: 'Ethan Carter', rating: 4, reviews: 12, lastWorked: 'Jul 10, 2025' },
  { id: '3', title: 'Warehouse Worker', name: 'Ethan Carter', rating: 4, reviews: 12, lastWorked: 'Jul 10, 2025' },
  { id: '4', title: 'Warehouse Worker', name: 'Ethan Carter', rating: 4, reviews: 12, lastWorked: 'Jul 10, 2025' },
  { id: '5', title: 'Worker Warehouse', name: 'Ethan Carter', rating: 4, reviews: 12, lastWorked: 'Jul 10, 2025' },
  { id: '6', title: 'Warehouse Worker', name: 'Ethan Carter', rating: 4, reviews: 12, lastWorked: 'Jul 10, 2025' },
];

const SeekerJob = () => {
  const renderStars = (count: number) => {
    return (
      <View style={{ flexDirection: 'row', marginVertical: 5 }}>
        {[1, 2, 3, 4, 5].map(i => (
          <FontAwesome
            key={i}
            name={i <= count ? 'star' : 'star-o'}
            size={18}
            color="#FBBF24"
            style={{ marginRight: 10 }}
          />
        ))}
      </View>
    );
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={[styles.actions]}>
        <Text style={styles.jobTitle}>Job: {item.title}</Text>
        {/* Actions */}
        <View style={styles.actions}>
          <Image
            source={require('@/assets/images/chatButton.png')}
            style={styles.actionIcon}
          />
          <Feather name="check" size={18} color="green" style={{ marginRight: 8 }} />
          <Feather name="x" size={18} color="red" style={{ marginRight: 8 }} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 5 }}>
        <View style={styles.userIcon} />
        <Text style={styles.name}>{item.name}</Text>
      </View>
      {/* Rating */}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {renderStars(item.rating)}
        <Text style={{ color: '#1F2937', fontWeight: '200', fontSize: 12 }}>({item.reviews} Reviews)</Text>
      </View>
      {/* Status */}
      <View style={styles.actions}>
        {/* Last worked */}
        <Text style={styles.lastWorked}>Last Worked:
          <Text style={{ fontWeight: '400', fontSize: 13, color: '#1F2937' }}> {item.lastWorked}</Text>
        </Text>
        <TouchableOpacity style={styles.confirmButton}>
          <Text style={{ color: '#3B82F6' }}>Confirmed</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SeekerHeaderWrapper
      headerTitle="Job Management"
      leftIconSource={require('@/assets/images/jobManagement.png')}
      showNotification
    >
      {/* Filter + Total */}
      <View style={styles.filterRow}>
        <TouchableOpacity style={styles.filterButton}>
          <Image
            source={require('@/assets/images/filter.png')}
            style={styles.filterIcon}
          />
          <Text style={{ color: '#1B453F' }}>Filter</Text>
        </TouchableOpacity>
        <Text style={styles.totalText}>Total 150 found</Text>
      </View>

      {/* Job List */}
      <FlatList
        data={jobs}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 120 }}
      />
    </SeekerHeaderWrapper>
  );
};

export default SeekerJob;

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 15,
    paddingHorizontal: 10,
  },
  filterButton: {
    borderWidth: 1,
    borderColor: '#1B453F',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  totalText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginVertical: 8,
    marginHorizontal: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '400',
    marginBottom: 4,
  },
  name: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: '400',
  },
  lastWorked: {
    marginTop: 4,
    color: '#6B7280',
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    marginRight: 8,
  },
  filterIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    marginRight: 8,
  },
  userIcon: {
    backgroundColor: '#DBDBDB',
    borderRadius: 4,
    padding: 9,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  confirmButton: {
    borderWidth: 1,
    borderColor: '#3B82F6',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 'auto',
  },
});
