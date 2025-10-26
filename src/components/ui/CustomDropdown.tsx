import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  ScrollView,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Typography from './Typography';

type DropdownOption = {
  label: string;
  value: string;
};

type CustomDropdownProps = {
  placeholder: string;
  items: DropdownOption[];
  value: string;
  label?: string;
  error?: string;
  onValueChange: (value: string) => void;
  style?: ViewStyle;
};

const CustomDropdown: React.FC<CustomDropdownProps> = ({
  placeholder,
  items,
  value,
  error,
  label = '',
  onValueChange,
  style,
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const selectedLabel = items.find(item => item.value === value)?.label;

  return (
    <View style={{ marginBottom: 12 }}>
      {label && <Text style={{ fontSize: 14, marginVertical: 4, fontWeight: '200' }}>{label}</Text>}
      <TouchableOpacity
        style={[styles.dropdown, style, { borderColor: error ? 'red' : '#ccc' }]}
        onPress={() => setModalVisible(true)}>
        <Typography style={styles.dropdownText}>
          {selectedLabel || placeholder}
        </Typography>
        <FontAwesome
          name={modalVisible ? 'caret-up' : 'caret-down'}
          size={18}
          color="#000"
          style={styles.icon}
        />
      </TouchableOpacity>
      {error && <Text style={styles.error}>{error}</Text>}

      <Modal visible={modalVisible} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
          activeOpacity={1}>
          <View style={styles.modalContent}>
            <ScrollView style={{ maxHeight: 200 }} contentContainerStyle={{ flexGrow: 1 }} nestedScrollEnabled>
              {items.map(item => {
                const isSelected = item.value === value;
                return (
                  <TouchableOpacity
                    key={item.value}
                    style={[styles.option, isSelected && styles.selectedOption]}
                    onPress={() => {
                      onValueChange(item.value);
                      setModalVisible(false);
                    }}>
                    <Typography
                      style={[
                        styles.optionText,
                        isSelected && styles.selectedOptionText,
                      ]}>
                      {item.label}
                    </Typography>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  error: { color: 'red', fontSize: 12, marginTop: 2 },
  dropdownText: {
    fontSize: 14,
    color: '#000',
    fontWeight: '400',
  },
  icon: {
    marginLeft: 10,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContent: {
    backgroundColor: '#fff',
    marginHorizontal: 40,
    borderRadius: 8,
    padding: 12,
  },
  option: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  selectedOption: {
    backgroundColor: '#f0f0f0',
  },
  optionText: {
    fontSize: 14,
    marginLeft: 5,
  },
  selectedOptionText: {
    color: '#007BFF',
    fontWeight: 'bold',
  },
});

export default CustomDropdown;
