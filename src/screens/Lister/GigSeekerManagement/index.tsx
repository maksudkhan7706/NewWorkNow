import React, {useMemo, useState} from 'react';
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
import {NavigationProp} from '@react-navigation/native';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import CustomDropdown from '@/components/ui/CustomDropdown';
import Feather from 'react-native-vector-icons/Feather';
import {useFetchSeekersQuery} from '@/services/seeker.service';
import {RootStackParamList} from '@/utils/intefaces';

// ✅ Type definitions for seekers
interface Seeker {
  name: string;
  time: string;
  date: string;
  skills: string[];
  status: string;
  tab: string;
  location: string;
  industry: string;
  seekerId: string;
  applicationId: string;
}

const GigSeekerManagement = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const {data, isLoading} = useFetchSeekersQuery({
    page: 1,
    limit: 10,
  });

  const [activeTab, setActiveTab] = useState('all');
  const [industry, setIndustry] = useState('all');
  const [location, setLocation] = useState('all');
  const [rating, setRating] = useState('any');
  const [search, setSearch] = useState('');

  const industryOptions = [
    {label: 'All Skills', value: 'all'},
    {label: 'Cleaning', value: 'cleaning'},
    {label: 'Security', value: 'security'},
    {label: 'Construction', value: 'construction'},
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

  // ✅ Extract seekers safely from API
  const seekersFromApi = data?.seekers || [];

  // ✅ Format API data for UI
  const formattedSeekers: Seeker[] = seekersFromApi.map((item: any) => ({
    name: item?.seekerName || 'Unknown',
    time: `${item?.shiftStartTime || '-'}-${item?.shiftEndTime || '-'}`,
    date: item?.shiftStartDate
      ? new Date(item.shiftStartDate).toLocaleDateString('en-GB')
      : '-',
    skills: item?.jobRequiredSkills || [],
    status:
      item?.shiftStatus === 'completed'
        ? 'Completed'
        : item?.applicationStatus === 'applied'
        ? 'Incoming'
        : 'Confirmed',
    tab:
      item?.shiftStatus === 'completed'
        ? 'completed'
        : item?.applicationStatus === 'applied'
        ? 'applied'
        : 'hired',
    location: item?.jobWorkLocation?.toLowerCase() || '',
    industry: item?.jobIndustry?.toLowerCase() || '',
    seekerId: item?.seekerId || '',
    applicationId: item?.applicationId || '',
  }));

  // ✅ Apply all filters + search
  const filteredSeekers = useMemo(() => {
    return formattedSeekers.filter(item => {
      const matchesTab = activeTab === 'all' || item.tab === activeTab;
      const matchesIndustry =
        industry === 'all' ||
        item.industry.toLowerCase().includes(industry.toLowerCase());
      const matchesLocation =
        location === 'all' ||
        item.location.toLowerCase().includes(location.toLowerCase());
      const matchesSearch =
        search === '' ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.skills.some(skill =>
          skill.toLowerCase().includes(search.toLowerCase()),
        );
      const matchesRating = rating === 'any'; // (future logic)

      return (
        matchesTab &&
        matchesIndustry &&
        matchesLocation &&
        matchesSearch &&
        matchesRating
      );
    });
  }, [formattedSeekers, activeTab, industry, location, rating, search]);

  // ✅ Render Card
  const renderCard = ({item}: {item: Seeker}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        navigation.navigate('SeekerDetails', {
          seekerId: item.seekerId || '',
          applicationId: item.applicationId,
        });
      }}
      activeOpacity={0.7}>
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
    </TouchableOpacity>
  );

  if (isLoading) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <DrawerHeaderWrapper headerTitle="Seeker Management">
      {/* Tabs */}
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

      {/* Search Bar */}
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

      {/* Filters */}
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

      {/* List or No Data */}
      {filteredSeekers.length > 0 ? (
        <FlatList
          data={filteredSeekers}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderCard}
          contentContainerStyle={{paddingBottom: 100}}
        />
      ) : (
        <View style={{marginTop: 50, alignItems: 'center'}}>
          <Typography style={{fontSize: 16, color: '#777'}}>
            No seekers found
          </Typography>
        </View>
      )}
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
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 10,
    marginHorizontal: 5,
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
