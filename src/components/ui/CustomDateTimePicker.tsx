import React, { useState } from 'react';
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

type CustomDateTimePickerProps = {
  value: Date;
  onChange: (date: Date) => void;
  placeholder?: string;
  style?: ViewStyle;
};

const CustomDateTimePicker: React.FC<CustomDateTimePickerProps> = ({
  value,
  onChange,
  placeholder = 'Select Date & Time',
  style,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [mode, setMode] = useState<'date' | 'time'>('date');
  const [tempDate, setTempDate] = useState(value || new Date());

  const formattedDate = value ? dayjs(value).format('DD MMM YYYY, hh:mm A') : '';

  const onChangeDateTime = (_: any, selected?: Date) => {
    if (Platform.OS === 'android') setShowPicker(false);
    if (selected) {
      if (mode === 'date') {
        // Date select hua, ab time picker open karo
        setTempDate(selected);
        setMode('time');
        if (Platform.OS === 'android') setShowPicker(true);
      } else {
        // Time select hua, final date-time set karo
        const finalDate = new Date(tempDate);
        finalDate.setHours(selected.getHours());
        finalDate.setMinutes(selected.getMinutes());
        onChange(finalDate);
        setMode('date');
      }
    } else {
      setMode('date'); // cancel hua to mode reset
    }
  };

  const openPicker = () => setShowPicker(true);
  const closePicker = () => setShowPicker(false);

  return (
    <>
      <TouchableOpacity
        style={[styles.dateInput, style]}
        onPress={openPicker}>
        <Typography style={styles.dateText}>
          {formattedDate || placeholder}
        </Typography>
        <Feather name="calendar" size={18} color="#000" style={styles.icon} />
      </TouchableOpacity>

      {showPicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={tempDate || new Date()}
          mode={mode}
          display="default"
          onChange={onChangeDateTime}
        />
      )}

      {Platform.OS === 'ios' && showPicker && (
        <Modal transparent animationType="slide">
          <View style={styles.iosModal}>
            <View style={styles.iosPickerContainer}>
              <DateTimePicker
                value={tempDate || new Date()}
                mode={mode}
                display="default"
                onChange={onChangeDateTime}
              />
              <TouchableOpacity
                style={styles.doneButton}
                onPress={() => {
                  if (mode === 'date') {
                    setMode('time');
                  } else {
                    const finalDate = new Date(tempDate);
                    onChange(finalDate);
                    closePicker();
                    setMode('date');
                  }
                }}>
                <Typography style={styles.doneText}>
                  {mode === 'date' ? 'Next' : 'Done'}
                </Typography>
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
  dateText: { fontSize: 14, color: '#000' },
  icon: { marginLeft: 10 },
  iosModal: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' },
  iosPickerContainer: { backgroundColor: '#fff', borderTopLeftRadius: 12, borderTopRightRadius: 12, padding: 16 },
  doneButton: { marginTop: 10, alignSelf: 'flex-end', paddingHorizontal: 10, paddingVertical: 6 },
  doneText: { fontSize: 16, color: '#007BFF' },
});

export default CustomDateTimePicker;
