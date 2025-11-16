import React, {useState, useRef} from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  ScrollView,
  Animated,
  Platform,
  Dimensions,
  UIManager,
  findNodeHandle,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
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
  const [scaleAnim] = useState(new Animated.Value(0));
  const [opacityAnim] = useState(new Animated.Value(0));
  const [dropdownPosition, setDropdownPosition] = useState({x: 0, y: 0, width: 0});
  const dropdownRef = useRef<View>(null);
  const screenHeight = Dimensions.get('window').height;
  const screenWidth = Dimensions.get('window').width;
  const padding = 16; // Safe padding from screen edges
  const maxDropdownHeight = 300; // Maximum height of dropdown
  const estimatedItemHeight = 50; // Approximate height per item
  const headerHeight = 50; // Height of modal header

  const selectedLabel = items?.find(item => item.value === value)?.label;

  const openModal = () => {
    // Measure dropdown position before opening modal
    if (dropdownRef.current) {
      const handle = findNodeHandle(dropdownRef.current);
      if (handle) {
        UIManager.measure(handle, (x, y, width, height, pageX, pageY) => {
          // Calculate dropdown dimensions
          const itemCount = items?.length || 0;
          const contentHeight = Math.min(
            itemCount * estimatedItemHeight + headerHeight,
            maxDropdownHeight
          );
          const dropdownWidth = Math.min(width, screenWidth - padding * 2);

          // Calculate vertical position
          let top = pageY + height + 4; // Default: below the input
          const spaceBelow = screenHeight - top;
          const spaceAbove = pageY;

          // If not enough space below, show above
          if (spaceBelow < contentHeight && spaceAbove > spaceBelow) {
            top = pageY - contentHeight - 4;
          }

          // Ensure dropdown doesn't go above screen
          if (top < padding) {
            top = padding;
          }

          // Ensure dropdown doesn't go below screen
          if (top + contentHeight > screenHeight - padding) {
            top = screenHeight - contentHeight - padding;
          }

          // Calculate horizontal position
          let left = pageX;
          
          // Ensure dropdown doesn't go off right edge
          if (left + dropdownWidth > screenWidth - padding) {
            left = screenWidth - dropdownWidth - padding;
          }

          // Ensure dropdown doesn't go off left edge
          if (left < padding) {
            left = padding;
          }

          setDropdownPosition({
            x: left,
            y: top,
            width: dropdownWidth,
          });
          
          // Open modal after position is set
          setModalVisible(true);
          Animated.parallel([
            Animated.spring(scaleAnim, {
              toValue: 1,
              useNativeDriver: true,
              tension: 50,
              friction: 7,
            }),
            Animated.timing(opacityAnim, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
            }),
          ]).start();
        });
        return; // Exit early, modal will open in measure callback
      }
    }
    
    // Fallback if measurement fails - center on screen
    setDropdownPosition({
      x: (screenWidth - 350) / 2,
      y: screenHeight * 0.3,
      width: 350,
    });
    
    setModalVisible(true);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeModal = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setModalVisible(false);
    });
  };

  const handleSelect = (itemValue: string) => {
    onValueChange(itemValue);
    closeModal();
  };

  return (
    <View style={{marginBottom: 12}}>
      {label && (
        <Typography
          style={{
            fontSize: 14,
            marginBottom: 6,
            fontWeight: '500',
            color: '#333',
          }}>
          {label}
        </Typography>
      )}
      <View ref={dropdownRef}>
        <TouchableOpacity
          style={[
            styles.dropdown,
            style,
            {
              borderColor: error ? '#EF4444' : modalVisible ? '#FCA311' : '#E5E7EB',
              backgroundColor: modalVisible ? '#FFFBF0' : '#FFFFFF',
              shadowColor: modalVisible ? '#FCA311' : '#000',
              shadowOpacity: modalVisible ? 0.1 : 0.05,
            },
          ]}
          onPress={openModal}
          activeOpacity={0.7}>
        <Typography
          style={[
            styles.dropdownText,
            {color: selectedLabel ? '#1F2937' : '#9CA3AF'},
          ]}>
          {selectedLabel || placeholder}
        </Typography>
        <Feather
          name={modalVisible ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={modalVisible ? '#FCA311' : '#6B7280'}
          style={styles.icon}
        />
        </TouchableOpacity>
      </View>
      {error && (
        <Text style={styles.error}>{error}</Text>
      )}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}>
        <TouchableOpacity
          style={styles.modalOverlay}
          onPress={closeModal}
          activeOpacity={1}>
          <Animated.View
            style={[
              styles.modalContent,
              {
                top: dropdownPosition.y || screenHeight * 0.3,
                left: dropdownPosition.x || (screenWidth - 350) / 2,
                width: dropdownPosition.width || Math.min(350, screenWidth - 32),
                opacity: opacityAnim,
                transform: [
                  {
                    scale: scaleAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.9, 1],
                    }),
                  },
                ],
              },
            ]}>
            <View style={styles.modalHeader}>
              <Typography style={styles.modalTitle}>Select Option</Typography>
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <Feather name="x" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}>
              {items?.map((item, index) => {
                const isSelected = item.value === value;
                const isLast = index === items.length - 1;
                return (
                  <TouchableOpacity
                    key={item.value}
                    style={[
                      styles.option,
                      isSelected && styles.selectedOption,
                      isLast && styles.lastOption,
                    ]}
                    onPress={() => handleSelect(item.value)}
                    activeOpacity={0.7}>
                    <View style={styles.optionContent}>
                      <Typography
                        style={[
                          styles.optionText,
                          isSelected && styles.selectedOptionText,
                        ]}>
                        {item.label}
                      </Typography>
                      {isSelected && (
                        <Feather
                          name="check"
                          size={18}
                          color="#FCA311"
                          style={styles.checkIcon}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  error: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '500',
  },
  dropdownText: {
    fontSize: 15,
    color: '#1F2937',
    fontWeight: '500',
    flex: 1,
  },
  icon: {
    marginLeft: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    maxWidth: 400,
    maxHeight: 300,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 8},
        shadowOpacity: 0.25,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  closeButton: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  scrollView: {
    maxHeight: 300,
  },
  scrollContent: {
    paddingVertical: 8,
  },
  option: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedOption: {
    backgroundColor: '#FFFBF0',
    borderLeftWidth: 3,
    borderLeftColor: '#FCA311',
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '400',
    flex: 1,
  },
  selectedOptionText: {
    color: '#FCA311',
    fontWeight: '600',
  },
  checkIcon: {
    marginLeft: 12,
  },
});

export default CustomDropdown;
