import React, {useState} from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import Typography from '@/components/ui/Typography';
import {useNavigation} from '@react-navigation/native';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import CustomDropdown from '@/components/ui/CustomDropdown';
import Feather from 'react-native-vector-icons/Feather';

const GigSeekerManagement = () => {
  const navigation = useNavigation();

  const [activeTab, setActiveTab] = useState('all'); // 👈 New state
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState('');
  const [search, setSearch] = useState('');

  const industryOptions = [
    {label: 'All Skills', value: 'all'},
    {label: 'Cleaning', value: 'cleaning'},
    {label: 'Security', value: 'security'},
  ];

  const locationOptions = [
    {label: 'All Location', value: 'all'},
    {label: 'Mumbai', value: 'mumbai'},
    {label: 'Jaipur', value: 'jaipur'},
  ];

  const ratingOptions = [
    {label: 'Any Rating', value: 'any'},
    {label: '5 Star', value: '5'},
    {label: '4 Star', value: '4'},
  ];

  const seekers = [
    {
      name: 'Arun Verma',
      time: '08:00 AM-04:00PM',
      date: '12/15/2024',
      skills: ['Customer service'],
      status: 'Incoming',
      tab: 'applied',
    },
    {
      name: 'Sarah Johnson',
      time: '08:00 AM-04:00PM',
      date: '12/15/2024',
      skills: ['Cleaning', 'Maintenance'],
      status: 'Confirmed',
      tab: 'hired',
    },
    {
      name: 'Mike Chen',
      time: '08:00 AM-04:00PM',
      date: '12/15/2024',
      skills: ['Security'],
      status: 'Completed',
      tab: 'all',
    },
    {
      name: 'John Doe',
      time: '09:00 AM-05:00PM',
      date: '12/16/2024',
      skills: ['Support'],
      status: 'Completed',
      tab: 'completed',
    },
    {
      name: 'Alex Lee',
      time: '10:00 AM-06:00PM',
      date: '12/17/2024',
      skills: ['Logistics'],
      status: 'Blocked',
      tab: 'blocked',
    },
  ];

  const filteredSeekers =
    activeTab === 'all'
      ? seekers
      : seekers.filter(item => item.tab === activeTab);

  const renderCard = (item, index) => (
    <View key={index} style={styles.card}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.cardHeader}>
          <Feather name="user" size={16} color="#333" />
          <Typography style={styles.cardTextStyle}>{item.name}</Typography>
        </View>
        <View style={styles.cardFooter}>
          <Image
            source={require('@/assets/images/chatButton.png')}
            style={styles.actionIcon}
          />
          <Image
            source={require('@/assets/images/acceptButton.png')}
            style={styles.actionIcon}
          />
          <Image
            source={require('@/assets/images/closeButton.png')}
            style={styles.actionIcon}
          />
        </View>
      </View>

      <View style={styles.commonRow}>
        <Feather name="clock" size={16} color="#333" />
        <Typography style={styles.cardTextStyle}>{item.time}</Typography>
      </View>

      <View style={styles.commonRow}>
        <Feather name="calendar" size={16} color="#333" />
        <Typography style={styles.cardTextStyle}>{item.date}</Typography>
      </View>

      <View style={[styles.commonRow, {justifyContent: 'space-between'}]}>
        <View style={styles.skillsContainer}>
          {item.skills.map((skill, idx) => (
            <View key={idx} style={styles.skillTag}>
              <Typography>{skill}</Typography>
            </View>
          ))}
        </View>
        <TouchableOpacity
          style={[
            styles.statusContainer,
            item.status === 'Incoming'
              ? styles.incoming
              : item.status === 'Confirmed'
              ? styles.confirmed
              : styles.completed,
          ]}>
          <Typography
            style={[
              styles.statusText,
              item.status === 'Incoming'
                ? {color: '#FFA500'}
                : item.status === 'Confirmed'
                ? {color: '#49DA44'}
                : {color: '#A9A9A9'},
            ]}>
            {item.status}
          </Typography>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <DrawerHeaderWrapper headerTitle="Seeker Management">
      {/*Tabs */}
      <View style={styles.tabsRow}>
        {['all', 'applied', 'hired', 'completed', 'blocked'].map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[
              styles.tabButton,
              activeTab === tab && styles.activeTabButton,
            ]}>
            <Typography
              style={[
                styles.tabText,
                activeTab === tab && styles.activeTabText,
              ]}>
              {tab === 'all'
                ? 'All Seekers'
                : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Typography>
          </TouchableOpacity>
        ))}
      </View>

      {/*Search Input + Filter Icon */}
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Search seekers"
          placeholderTextColor="#777"
          value={search}
          onChangeText={setSearch}
          style={styles.searchInput}
        />
        <TouchableOpacity style={styles.filterIconWrapper}>
          <Feather name="filter" size={20} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Dropdowns */}
      <View style={styles.filtersRow}>
        <CustomDropdown
          placeholder="All Skills"
          items={industryOptions}
          value={industry}
          onValueChange={setIndustry}
        />
        <CustomDropdown
          placeholder="All Location"
          items={locationOptions}
          value={location}
          onValueChange={setLocation}
        />
        <CustomDropdown
          placeholder="Any Rating"
          items={ratingOptions}
          value={rating}
          onValueChange={setRating}
        />
      </View>

      {/* List */}
      <FlatList
        data={filteredSeekers}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({item, index}) => renderCard(item, index)}
        contentContainerStyle={{paddingBottom: 100}}
      />
    </DrawerHeaderWrapper>
  );
};

const styles = StyleSheet.create({
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  tabButton: {
    paddingVertical: 2,
    paddingHorizontal: 5,
    borderRadius: 5,
  },
  activeTabButton: {
    backgroundColor: '#F4A420',
  },
  tabText: {
    fontSize: 14,
    color: '#555',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    // marginHorizontal: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  filterIconWrapper: {
    marginLeft: 8,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#e6e6e6',
  },
  filtersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    // marginHorizontal: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop:10,
    marginHorizontal:5,
    // margin: 10,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    marginTop: 10,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillTag: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 6,
    marginBottom: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    width: 22,
    height: 22,
    marginHorizontal: 1,
    resizeMode: 'contain',
  },
  statusContainer: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  incoming: {
    borderColor: '#FFA500',
  },
  confirmed: {
    borderColor: '#49DA44',
  },
  completed: {
    borderColor: '#A9A9A9',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardTextStyle: {
    fontSize: 14,
    marginLeft: 8,
    color: '#333',
  },
});

export default GigSeekerManagement;
