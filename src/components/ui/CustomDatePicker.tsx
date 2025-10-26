import React, {useState} from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  Platform,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Typography from './Typography';
import Feather from 'react-native-vector-icons/Feather';
import dayjs from 'dayjs';

type CustomDatePickerProps = {
  value: Date;
  onChange: (date: Date) => void;
  placeholder?: string;
  style?: ViewStyle;
};

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  value,
  onChange,
  placeholder = 'Select date',
  style,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const formattedDate = value ? dayjs(value).format('DD MMM YYYY') : '';

  const onDateChange = (_: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowPicker(false);
    if (selectedDate) {
      onChange(selectedDate); // parent state update
    }
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.dateInput, style]}
        onPress={() => setShowPicker(true)}>
        <Typography style={styles.dateText}>
          {formattedDate || placeholder}
        </Typography>
        <Feather name="calendar" size={18} color="#000" style={styles.icon} />
      </TouchableOpacity>

      {showPicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={value || new Date()}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      )}

      {Platform.OS === 'ios' && showPicker && (
        <Modal transparent animationType="slide">
          <View style={styles.iosModal}>
            <View style={styles.iosPickerContainer}>
              <DateTimePicker
                value={value || new Date()}
                mode="date"
                display="default"
                onChange={onDateChange}
              />
              <TouchableOpacity
                style={styles.doneButton}
                onPress={() => setShowPicker(false)}>
                <Typography style={styles.doneText}>Done</Typography>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  dateInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    marginHorizontal: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#000',
  },
  icon: {
    marginLeft: 10,
  },
  iosModal: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  iosPickerContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    padding: 16,
  },
  doneButton: {
    marginTop: 10,
    alignSelf: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  doneText: {
    fontSize: 16,
    color: '#007BFF',
  },
});

export default CustomDatePicker;