import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Image,
} from 'react-native';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import Feather from 'react-native-vector-icons/Feather';
import CustomDropdown from '@/components/ui/CustomDropdown';
import CustomDatePicker from '@/components/ui/CustomDatePicker';

type ShiftItem = {
  id: number;
  title: string;
  name: string;
  time: string;
  date: string;
  status: 'Apply' | 'Confirmed' | 'Cancel';
};

const filters = [
  {
    placeholder: 'Location',
    icon: require('@/assets/images/loactionVector.png'),
  },
  {
    placeholder: 'All Industries',
  },
  {
    placeholder: 'Any Time',
  },
  {
    placeholder: 'mm/dd/yyyy',
    icon: require('@/assets/images/calendericon.png'),
  },
];

const availableShiftsList: ShiftItem[] = [
  {
    id: 1,
    title: 'Cashier – Morning Shift',
    name: 'Arun Verma',
    time: '08:00 AM - 04:00PM',
    date: '12/15/2024',
    status: 'Apply',
  },
  {
    id: 2,
    title: 'Cashier – Morning Shift',
    name: 'Arun Verma',
    time: '08:00 AM - 04:00PM',
    date: '12/15/2024',
    status: 'Confirmed',
  },
  {
    id: 3,
    title: 'Eng – Morning Shift',
    name: 'Arun Verma',
    time: '08:00 AM - 04:00PM',
    date: '12/15/2024',
    status: 'Cancel',
  },
];

const industryOptions = [
  {label: 'All Industries', value: ''},
  {label: 'Retail', value: 'retail'},
  {label: 'Manufacturing', value: 'manufacturing'},
];

const timeOptions = [
  {label: 'Any Time', value: ''},
  {label: 'Morning', value: 'morning'},
  {label: 'Evening', value: 'evening'},
];

const ShiftManagement = () => {
  const [industry, setIndustry] = useState('');
  const [time, setTime] = useState('');
  const [menuVisibleId, setMenuVisibleId] = useState<number | null>(null);
  const [date, setDate] = useState<Date>(new Date());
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

    // For date picker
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

    // For location or other plain text input with icon
    return (
      <View key={index} style={{width: '48%', flexGrow: 1}}>
        <View style={styles.inputWrapper}>
          <TextInput
            placeholder={item.placeholder}
            style={{flex: 1}}
            placeholderTextColor="#777"
          />
          <Image
            source={item.icon}
            style={styles.iconStyle}
            resizeMode="contain"
          />
        </View>
      </View>
    );
  };

  const renderMenuModal = (itemId: number) => (
    <Modal
      visible={menuVisibleId === itemId}
      transparent
      animationType="fade"
      onRequestClose={() => setMenuVisibleId(null)}>
      <TouchableOpacity
        style={styles.menuOverlay}
        activeOpacity={1}
        onPressOut={() => setMenuVisibleId(null)}>
        <View style={styles.menuBox}>
          {['Edit', 'Delete', 'View'].map(action => (
            <TouchableOpacity key={action} style={styles.menuItem}>
              <Typography>{action}</Typography>
            </TouchableOpacity>
          ))}
        </View>
      </TouchableOpacity>
    </Modal>
  );

  const renderItem = ({item}: {item: ShiftItem}) => (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Typography style={styles.role}>{item.title}</Typography>
        <TouchableOpacity onPress={() => setMenuVisibleId(item.id)}>
          <Feather name="more-vertical" size={20} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.commonRow}>
        <View
          style={{
            backgroundColor: '#DBDBDB',
            height: 30,
            width: 30,
          }}></View>
        <Typography style={styles.cardUserName}>{item.name}</Typography>
      </View>

      <View style={styles.cardButton}>
        <View style={[styles.commonRow, {marginBottom: 0, marginTop: 0}]}>
          <Typography style={styles.cardText}>Date:</Typography>
          <Typography style={styles.cardText}>{item.date}</Typography>
        </View>
        <Typography style={styles.cardText}> | </Typography>
        <TouchableOpacity style={styles.statusContainer}>
          <Typography style={styles.cardText}>Status:</Typography>
          <Typography
            style={[
              styles.status,
              item.status === 'Apply'
                ? styles.apply
                : item.status === 'Confirmed'
                ? styles.confirm
                : styles.cancel,
            ]}>
            {item.status}
          </Typography>
        </TouchableOpacity>
      </View>
      {renderMenuModal(item.id)}
    </View>
  );

  return (
    <DrawerHeaderWrapper headerTitle="Shift Management">
      <View style={styles.filtersContainer}>{filters.map(renderFilter)}</View>
      <View style={{paddingHorizontal: 5, paddingVertical: 10}}>
        <Typography style={styles.role}>Available Shifts</Typography>
        <Typography style={styles.shiftCount}>24 shifts found</Typography>
      </View>

      <FlatList
        data={availableShiftsList}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.cardContainer}
        showsVerticalScrollIndicator={false}
      />
    </DrawerHeaderWrapper>
  );
};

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
});

export default ShiftManagement;
