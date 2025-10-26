import React, { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, FlatList } from 'react-native';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import ShiftCard from './components/ShiftCard';

const shifts = [
  {
    id: '1',
    title: 'Graphic Designer',
    name: 'Ethan Carter',
    date: 'Dec 18, 2021',
    time: '08:00 AM - 04:00 PM',
    payment: '₹10,000',
    location: 'Jaipur, Rajasthan',
  },
  {
    id: '2',
    title: 'Graphic Designer',
    name: 'Ethan Carter',
    date: 'Dec 20, 2021',
    time: '10:00 AM - 06:00 PM',
    payment: '₹8,000',
    location: 'Delhi, India',
  },
  {
    id: '3',
    title: 'App Designer',
    name: 'Ethan Carter',
    date: 'Dec 20, 2021',
    time: '10:00 AM - 06:00 PM',
    payment: '₹8,000',
    location: 'Delhi, India',
  },
    {
    id: '4',
    title: 'Frontend Developer',
    name: 'Ethan Carter',
    date: 'Dec 20, 2021',
    time: '10:00 AM - 06:00 PM',
    payment: '₹8,000',
    location: 'Delhi, India',
  },
];

const SeekerShift = () => {
  const [activeTab, setActiveTab] = useState('Upcoming');

  return (
    <SeekerHeaderWrapper
      headerTitle="Shift Management"
      leftIconSource={require('@/assets/images/shiftManagement.png')}
    >
      <View style={{ flex: 1 }}>
        {/* Tabs */}
        <View style={styles.tabsRow}>
          {['Upcoming', 'Applied', 'Shortlisted', 'Completed'].map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabButton,
                activeTab === tab && styles.activeTabButton,
              ]}
            >
              <Typography style={styles.tabText}>{tab}</Typography>
            </TouchableOpacity>
          ))}
        </View>

        {/* Shift list */}
        <View style={{ flex: 1,}}>
          <FlatList
            data={shifts}
            keyExtractor={item => item.id}
            renderItem={({ item }) => <ShiftCard {...item} />}
            contentContainerStyle={{ paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          />
        </View>
      </View>
    </SeekerHeaderWrapper>
  );
};

export default SeekerShift;

const styles = StyleSheet.create({
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    borderBottomWidth: 0.3,
    borderBottomColor: '#c2babaff',
    paddingBottom: 10,
    paddingHorizontal: 10,
  },
  tabButton: {
    paddingVertical: 4,
  },
  activeTabButton: {
    borderBottomWidth: 2,
    borderBottomColor: '#4A4A4A',
  },
  tabText: {
    fontSize: 12,
    color: '#4A4A4A',
    fontWeight: '600',
  },
});
