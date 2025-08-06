// components/ui/PopoverMenu.tsx
import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Typography from './Typography';

interface PopoverMenuProps {
  position: {x: number; y: number};
  visible: boolean;
  onClose: () => void;
  onSelect: (action: string) => void;
  style?: StyleProp<ViewStyle>;
}

const PopoverMenu: React.FC<PopoverMenuProps> = ({
  position,
  visible,
  onClose,
  onSelect,
  style,
}) => {
  if (!visible) return null;

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onClose}
      style={styles.overlay}>
      <View
        style={[
          styles.container,
          {
            top: position.y + 4,
            left: Math.min(
              position.x - 160,
              Dimensions.get('window').width - 180,
            ),
          },
          style,
        ]}>
        {['View', 'Edit', 'Duplicate', 'Close'].map(action => (
          <TouchableOpacity
            key={action}
            style={styles.menuItem}
            onPress={() => onSelect(action)}>
            <Typography style={styles.menuText}>{action}</Typography>
          </TouchableOpacity>
        ))}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  container: {
    position: 'absolute',
    width: 180,
    backgroundColor: '#fff',
    borderRadius: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    paddingVertical: 4,
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderColor: '#eee',
  },
  menuText: {
    fontSize: 14,
    color: '#333',
  },
});

export default PopoverMenu;
