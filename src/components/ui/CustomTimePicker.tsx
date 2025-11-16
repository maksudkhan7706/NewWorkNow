import React, {useState, useEffect} from 'react';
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

type CustomTimePickerProps = {
  value: Date;
  onChange: (date: Date) => void;
  placeholder?: string;
  style?: ViewStyle;
  error?: string;
};

const CustomTimePicker: React.FC<CustomTimePickerProps> = ({
  value,
  onChange,
  placeholder = 'Select time',
  style,
  error,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [tempTime, setTempTime] = useState(value || new Date());
  const formattedTime = value ? dayjs(value).format('hh:mm A') : '';

  useEffect(() => {
    if (value) {
      setTempTime(value);
    }
  }, [value]);

  const onTimeChange = (_: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
      if (selectedTime) {
        onChange(selectedTime);
      }
    } else {
      // iOS: Store the selected time temporarily
      if (selectedTime) {
        setTempTime(selectedTime);
      }
    }
  };

  const handleDone = () => {
    onChange(tempTime);
    setShowPicker(false);
  };

  return (
    <>
      <TouchableOpacity
        style={[
          styles.timeInput,
          error && styles.timeInputError,
          style,
        ]}
        onPress={() => setShowPicker(true)}>
        <Typography style={[styles.timeText, !formattedTime && styles.placeholderText]}>
          {formattedTime || placeholder}
        </Typography>
        <Feather name="clock" size={18} color={error ? '#EF4444' : '#6B7280'} style={styles.icon} />
      </TouchableOpacity>
      {error && (
        <Typography style={styles.errorText}>{error}</Typography>
      )}

      {showPicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={value || new Date()}
          mode="time"
          display="default"
          onChange={onTimeChange}
        />
      )}

      {Platform.OS === 'ios' && showPicker && (
        <Modal transparent animationType="slide">
          <View style={styles.iosModal}>
            <View style={styles.iosPickerContainer}>
              <View style={styles.iosHeader}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setTempTime(value || new Date());
                    setShowPicker(false);
                  }}>
                  <Typography style={styles.cancelText}>Cancel</Typography>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.doneButton}
                  onPress={handleDone}>
                  <Typography style={styles.doneText}>Done</Typography>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={tempTime || new Date()}
                mode="time"
                display="spinner"
                onChange={onTimeChange}
              />
            </View>
          </View>
        </Modal>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  timeInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    minHeight: 48,
  },
  timeInputError: {
    borderColor: '#EF4444',
  },
  timeText: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '400',
    flex: 1,
  },
  placeholderText: {
    color: '#9CA3AF',
  },
  icon: {
    marginLeft: 10,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 6,
    marginLeft: 4,
  },
  iosModal: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  iosPickerContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
  },
  iosHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  cancelText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  doneButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  doneText: {
    fontSize: 16,
    color: '#FCA311',
    fontWeight: '600',
  },
});

export default CustomTimePicker;

