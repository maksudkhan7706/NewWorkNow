import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Image,
  RefreshControl,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import Feather from 'react-native-vector-icons/Feather';
import CustomDropdown from '@/components/ui/CustomDropdown';
import CustomDatePicker from '@/components/ui/CustomDatePicker';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {useDispatch, useSelector} from 'react-redux';
import {
  useFetchShiftsQuery,
  useLazyFetchShiftsQuery,
} from '@/services/shifts.service';
import {nextPage, setPage} from '@/store/slices/pagination.slice';
import {selectCurrentPage} from '@/store/slices/pagination.selector';
import {Shift} from '@/types/shifts';
import {RootStackParamList} from '@/utils/intefaces';
const filters = [
  {
    placeholder: 'Location',
    icon: require('@/assets/images/loactionVector.png'),
  },
  {placeholder: 'All Industries'},
  {placeholder: 'Any Time'},
  {
    placeholder: 'mm/dd/yyyy',
    icon: require('@/assets/images/calendericon.png'),
  },
];

const industryOptions = [
  {label: 'All Industries', value: ''},
  {label: 'Hospitality', value: 'hospitality'},
  {label: 'Construction', value: 'construction'},
  {label: 'Healthcare', value: 'healthcare'},
  {label: 'Retail', value: 'retail'},
  {label: 'Information Technology (IT)', value: 'it'},
  {label: 'Education & Training', value: 'education_training'},
  {label: 'Banking & Finance', value: 'banking_finance'},
  {label: 'Manufacturing', value: 'manufacturing'},
  {label: 'Transportation & Logistics', value: 'transportation_logistics'},
  {label: 'Agriculture & Farming', value: 'agriculture_farming'},
  {label: 'Media & Entertainment', value: 'media_entertainment'},
  {label: 'Government / Public Sector', value: 'government_public'},
  {label: 'Real Estate & Property', value: 'real_estate'},
  {label: 'Legal & Law', value: 'legal_law'},
  {label: 'Energy & Utilities', value: 'energy_utilities'},
  {label: 'Telecommunications', value: 'telecommunications'},
  {label: 'Marketing & Advertising', value: 'marketing_advertising'},
  {label: 'Others / Miscellaneous', value: 'others'},
];

const timeOptions = [
  {label: 'Any Time', value: ''},
  {label: 'Morning', value: 'morning'},
  {label: 'Evening', value: 'evening'},
];

const ShiftManagement: React.FC = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const page = useSelector(selectCurrentPage);
  const dispatch = useDispatch();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  // filters
  const [industry, setIndustry] = useState('');
  const [time, setTime] = useState('');
  const [date, setDate] = useState<Date>(new Date());
  const [search, setSearch] = useState('');

  // API hook
  const {data, isFetching, refetch} = useFetchShiftsQuery({
    page,
    limit: 10,
    search: search || undefined,
  });
  const [triggerFetch] = useLazyFetchShiftsQuery();

  // pagination load more
  const loadMore = () => {
    if (!isFetching && data?.hasMore) {
      dispatch(nextPage());
    }
  };

  const [menuVisibleId, setMenuVisibleId] = useState<string | null>(null);

  const renderFilter = (item: any, index: number) => {
    if (item.placeholder === 'All Industries') {
      return (
        <View key={index} style={{width: '48%', flexGrow: 1}}>
          <CustomDropdown
            placeholder="All Industries"
            items={industryOptions}
            value={industry}
            onValueChange={setIndustry}
          />
        </View>
      );
    }

    if (item.placeholder === 'Any Time') {
      return (
        <View key={index} style={{width: '48%', flexGrow: 1}}>
          <CustomDropdown
            placeholder="Any Time"
            items={timeOptions}
            value={time}
            onValueChange={setTime}
          />
        </View>
      );
    }

    if (item.placeholder === 'mm/dd/yyyy') {
      return (
        <View key={index} style={{width: '48%', flexGrow: 1}}>
          <CustomDatePicker
            value={date}
            onChange={setDate}
            placeholder="mm/dd/yyyy"
            style={{flex: 1}}
          />
        </View>
      );
    }

    return (
      <View key={index} style={{width: '48%', flexGrow: 1}}>
        <View style={styles.inputWrapper}>
          <TextInput
            placeholder={item.placeholder}
            style={{flex: 1}}
            placeholderTextColor="#777"
          />
          {item.icon && (
            <Image
              source={item.icon}
              style={styles.iconStyle}
              resizeMode="contain"
            />
          )}
        </View>
      </View>
    );
  };

  const renderMenuModal = (shiftId: string) => (
    <Modal
      visible={menuVisibleId === shiftId}
      transparent
      animationType="fade"
      onRequestClose={() => setMenuVisibleId(null)}>
      <TouchableOpacity
        style={styles.menuOverlay}
        activeOpacity={1}
        onPressOut={() => setMenuVisibleId(null)}>
        <View style={styles.menuBox}>
          {['View', 'Edit', 'Delete'].map(action => (
            <TouchableOpacity
              key={action}
              style={styles.menuItem}
              onPress={() => {
                setMenuVisibleId(null);
                if (action === 'View') {
                  navigation.navigate('ShiftDetails', {shiftId});
                } else if (action === 'Edit') {
                  // TODO: Navigate to update screen
                }
              }}>
              <Typography>{action}</Typography>
            </TouchableOpacity>
          ))}
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completed.';
      case 'in_progress':
        return 'In Progress';
      case 'pending':
        return 'Pending';
      default:
        return status;
    }
  };

  const renderItem = ({item}: {item: Shift}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        navigation.navigate('ShiftDetails', {shiftId: item._id});
      }}
      activeOpacity={0.7}>
      <View style={styles.headerRow}>
        <Typography style={styles.role}>
          {item.jobId.jobTitle} - {item.jobId.preferredShift}
        </Typography>
        <TouchableOpacity
          onPress={e => {
            e.stopPropagation();
            setMenuVisibleId(item.shiftId);
          }}>
          <Feather name="more-vertical" size={20} color="#333" />
        </TouchableOpacity>
      </View>
      <View style={styles.commonRow}>
        <View style={{backgroundColor: '#DBDBDB', height: 30, width: 30}} />
        <Typography style={styles.cardUserName}>
          {item.createdBy.first_name === 'FirstName' &&
          item.createdBy.last_name === 'LastName'
            ? 'N/A'
            : `${item.createdBy.first_name} ${item.createdBy.last_name}`}
        </Typography>
      </View>

      <View style={styles.cardButton}>
        <View style={[styles.commonRow, {marginBottom: 0, marginTop: 0}]}>
          <Typography style={styles.cardText}>Date:</Typography>
          <Typography style={styles.cardText}>
            {new Date(item.startDate).toLocaleDateString()}
          </Typography>
        </View>
        <Typography style={styles.cardText}> | </Typography>
        <TouchableOpacity style={styles.statusContainer}>
          <Typography style={styles.cardText}>Status: </Typography>
          <Typography style={[styles.status, {textTransform: 'none'}]}>
            {getStatusLabel(item.status)}
          </Typography>
        </TouchableOpacity>
      </View>

      {renderMenuModal(item.shiftId)}
    </TouchableOpacity>
  );

  const filteredData = (data?.shifts ?? []).filter(item => {
    const text = search.toLowerCase();
    return (
      item.jobId?.jobTitle?.toLowerCase().includes(text) ||
      item.jobId?.preferredShift?.toLowerCase().includes(text) ||
      `${item.createdBy?.first_name} ${item.createdBy?.last_name}`
        .toLowerCase()
        .includes(text) ||
      new Date(item.startDate)
        .toLocaleDateString()
        .toLowerCase()
        .includes(text) ||
      item.status?.toLowerCase().includes(text) ||
      item?.workLocation?.toLowerCase().includes(text)
    );
  });

  return (
    <DrawerHeaderWrapper headerTitle="Shift Management">
      {/* <View style={styles.filtersContainer}>{filters.map(renderFilter)}</View> */}
      <Typography style={styles.role}>Available Shifts</Typography>
      <View style={styles.topRow}>
        <View>
          <Typography style={styles.count}>
            {data?.shifts?.length ?? 0} shifts found
          </Typography>
        </View>

        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search here"
            placeholderTextColor="#A9A9A9"
            value={search}
            onChangeText={setSearch}
          />
          {search.trim() === '' ? (
            <Feather name="search" size={18} color="#A9A9A9" />
          ) : (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Feather name="x-circle" size={18} color="#A9A9A9" />
            </TouchableOpacity>
          )}
        </View>
      </View>
      {/* <View style={{ paddingHorizontal: 5, paddingVertical: 10 }}>
        <Typography style={styles.role}>Available Shifts</Typography>
        <Typography style={styles.shiftCount}>
          {data?.shifts?.length ?? 0} shifts found
        </Typography>
      </View> */}
      <FlatList
        data={filteredData ?? []}
        renderItem={renderItem}
        keyExtractor={item => item.shiftId}
        onEndReached={data?.hasMore ? loadMore : undefined}
        onEndReachedThreshold={0.4}
        contentContainerStyle={[
          styles.cardContainer,
          {paddingBottom: tabBarHeight + 16},
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={() => {
              dispatch(setPage(1));
              refetch();
            }}
            colors={['#FCA311']}
            tintColor="#FCA311"
          />
        }
        ListFooterComponent={
          isFetching && page > 1 ? (
            <Typography style={styles.loading}>Loading…</Typography>
          ) : !data?.hasMore && data?.shifts?.length ? (
            <Typography style={styles.end}>— End of list —</Typography>
          ) : null
        }
        ListEmptyComponent={
          <Typography style={styles.empty}>
            {search ? 'No matching shifts found!' : 'No shifts found!'}
          </Typography>
        }
      />
    </DrawerHeaderWrapper>
  );
};

export default ShiftManagement;

const styles = StyleSheet.create({
  filtersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 5,
    rowGap: 10,
    columnGap: 10,
  },
  inputWrapper: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingLeft: 12,
    paddingRight: 10,
    fontSize: 14,
    color: '#000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  iconStyle: {
    width: 18,
    height: 18,
  },

  shiftCount: {
    fontWeight: '400',
    marginBottom: 8,
  },
  cardContainer: {
    paddingBottom: 100,
  },
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  role: {
    fontSize: 16,
    textDecorationLine: 'underline',
    marginBottom: 10,
  },
  cardUserName: {
    fontSize: 16,
    marginLeft: 8,
    color: '#1C1C1C',
  },
  time: {
    fontSize: 14,
    marginLeft: 8,
    color: '#333',
  },
  cardText: {
    fontSize: 14,
    // marginLeft: 8,
    color: '#333',
  },
  commonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    marginTop: 10,
  },

  cardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginTop: 10,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  status: {
    fontWeight: '600',
    fontSize: 13,
  },
  apply: {
    color: '#FFA500',
  },
  confirm: {
    color: '#4CAF50',
  },
  cancel: {
    color: '#f44336',
  },
  menuOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  menuBox: {
    width: 140,
    backgroundColor: '#fff',
    borderRadius: 10,
    elevation: 6,
    paddingVertical: 10,
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  empty: {fontSize: 16, color: '#999', textAlign: 'center', marginTop: 40},
  loading: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginVertical: 8,
  },
  end: {fontSize: 13, color: '#aaa', textAlign: 'center', marginVertical: 8},
  topRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 20},
  count: {marginRight: 10, fontSize: 14, color: '#555'},

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 40,
  },
  searchInput: {flex: 1, fontSize: 14, color: '#000'},
});
