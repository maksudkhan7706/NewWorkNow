import React, {useState, useRef, useEffect} from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Typography from './Typography';

export type MenuAction = {
  label: string;
  value: string;
  icon?: string;
  destructive?: boolean;
  disabled?: boolean;
};

interface ActionMenuProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (action: string) => void;
  actions: MenuAction[];
  position?: {x: number; y: number};
  anchorRef?: React.RefObject<View>;
  anchorPosition?: {x: number; y: number; width: number; height: number};
}

const ActionMenu: React.FC<ActionMenuProps> = ({
  visible,
  onClose,
  onSelect,
  actions,
  position,
  anchorRef,
  anchorPosition,
}) => {
  const [menuPosition, setMenuPosition] = useState({x: 0, y: 0});
  const [scaleAnim] = useState(new Animated.Value(0));
  const [opacityAnim] = useState(new Animated.Value(0));
  const menuRef = useRef<View>(null);
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;

  useEffect(() => {
    if (visible) {
      // Small delay to ensure position prop is set
      const timer = setTimeout(() => {
        calculatePosition();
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
      }, 50);
      
      return () => clearTimeout(timer);
    } else {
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
      ]).start();
    }
  }, [visible, position?.x, position?.y, anchorPosition]);

  const calculatePosition = () => {
    const menuWidth = 180;
    const menuHeight = actions.length * 48 + 16;
    const padding = 10;

    if (position) {
      // Position provided directly - position.x is the right edge of button
      // Align menu to right edge of button
      let left = position.x - menuWidth;
      let top = position.y + 4; // Small gap below button

      // Adjust if menu goes off screen horizontally
      if (left < padding) {
        // Not enough space on left, align to left edge of button instead
        left = position.x - menuWidth; // This will be negative, so we'll adjust
        // If still negative, show to the right of button
        if (left < padding) {
          left = position.x; // Show to the right if no space on left
        }
      }
      if (left + menuWidth > screenWidth - padding) {
        left = screenWidth - menuWidth - padding;
      }

      // Adjust if menu goes off screen vertically
      if (top + menuHeight > screenHeight - padding) {
        top = position.y - menuHeight - 4; // Show above if no space below
      }
      if (top < padding) {
        top = padding;
      }

      setMenuPosition({x: left, y: top});
      return;
    }

    if (anchorPosition) {
      let left = anchorPosition.x + anchorPosition.width - menuWidth;
      let top = anchorPosition.y + anchorPosition.height + 4;

      // Adjust if menu goes off screen
      if (left < padding) {
        left = anchorPosition.x; // Align to left edge of button
      }
      if (left + menuWidth > screenWidth - padding) {
        left = screenWidth - menuWidth - padding;
      }
      if (top + menuHeight > screenHeight - padding) {
        top = anchorPosition.y - menuHeight - 4; // Show above
      }
      if (top < padding) {
        top = padding;
      }

      setMenuPosition({x: left, y: top});
      return;
    }

    if (anchorRef?.current) {
      anchorRef.current.measure((x, y, width, height, pageX, pageY) => {
        let left = pageX + width - menuWidth;
        let top = pageY + height + 4;

        // Adjust if menu goes off screen
        if (left < padding) {
          left = pageX;
        }
        if (left + menuWidth > screenWidth - padding) {
          left = screenWidth - menuWidth - padding;
        }
        if (top + menuHeight > screenHeight - padding) {
          top = pageY - menuHeight - 4;
        }
        if (top < padding) {
          top = padding;
        }

        setMenuPosition({x: left, y: top});
      });
    } else {
      // Default to top-right if no position info
      setMenuPosition({
        x: screenWidth - menuWidth - padding,
        y: padding + 60, // Below status bar
      });
    }
  };

  const handleSelect = (action: string) => {
    onSelect(action);
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}>
        <Animated.View
          ref={menuRef}
          style={[
            styles.menuContainer,
            {
              top: menuPosition.y,
              left: menuPosition.x,
              opacity: opacityAnim,
              transform: [
                {
                  scale: scaleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.8, 1],
                  }),
                },
              ],
            },
          ]}>
          {actions.map((action, index) => {
            if (action.disabled) {
              return (
                <View
                  key={action.value}
                  style={[
                    styles.menuItem,
                    index === actions.length - 1 && styles.lastMenuItem,
                  ]}>
                  <View style={styles.menuItemContent}>
                    {action.icon && (
                      <Feather
                        name={action.icon as any}
                        size={18}
                        color="#D1D5DB"
                        style={styles.menuIcon}
                      />
                    )}
                    <Typography style={styles.menuTextDisabled}>
                      {action.label}
                    </Typography>
                  </View>
                </View>
              );
            }

            return (
              <TouchableOpacity
                key={action.value}
                style={[
                  styles.menuItem,
                  action.destructive && styles.destructiveItem,
                  index === actions.length - 1 && styles.lastMenuItem,
                ]}
                onPress={() => handleSelect(action.value)}
                activeOpacity={0.7}>
                <View style={styles.menuItemContent}>
                  {action.icon && (
                    <Feather
                      name={action.icon as any}
                      size={18}
                      color={
                        action.destructive
                          ? '#EF4444'
                          : action.icon === 'check'
                          ? '#10B981'
                          : '#6B7280'
                      }
                      style={styles.menuIcon}
                    />
                  )}
                  <Typography
                    style={[
                      styles.menuText,
                      action.destructive && styles.destructiveText,
                    ]}>
                    {action.label}
                  </Typography>
                </View>
              </TouchableOpacity>
            );
          })}
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  menuContainer: {
    position: 'absolute',
    width: 180,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lastMenuItem: {
    borderBottomWidth: 0,
  },
  destructiveItem: {
    backgroundColor: '#FEF2F2',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    marginRight: 12,
  },
  menuText: {
    fontSize: 15,
    color: '#1F2937',
    fontWeight: '500',
    flex: 1,
  },
  menuTextDisabled: {
    fontSize: 15,
    color: '#D1D5DB',
    fontWeight: '400',
    flex: 1,
  },
  destructiveText: {
    color: '#EF4444',
    fontWeight: '600',
  },
});

export default ActionMenu;

