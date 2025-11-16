import React from 'react';
import {
  Text,
  View,
  StyleSheet,
  TextInput,
  ViewStyle,
  KeyboardTypeOptions,
} from 'react-native';

type InputProps = {
  label?: string;
  value: string;
  placeholder?: string;
  onChangeText?: (text: string) => void;
  multiline?: boolean;
  error?: string;
  style?: ViewStyle;
  inputStyle?: ViewStyle;
  keyboardType?: KeyboardTypeOptions;
  editable?: boolean;
};

const Input: React.FC<InputProps> = ({
  label,
  value,
  placeholder,
  onChangeText,
  multiline = false,
  error,
  style,
  inputStyle,
  keyboardType = 'default',
  editable = true, // default true
}) => (
  <View style={[styles.inputWrapper, style]}>
    {label && <Text style={styles.label}>{label}</Text>}
    <TextInput
      style={[
        styles.input,
        inputStyle,
        multiline && styles.multiline,
        error && {borderColor: 'red'},
        !editable && {backgroundColor: '#f2f2f2'},
      ]}
      keyboardType={keyboardType}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      multiline={multiline}
      placeholderTextColor="#888"
      editable={editable} 
    />
    {error && <Text style={styles.error}>{error}</Text>}
  </View>
);

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputWrapper: {
    marginBottom: 0,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#111827',
    backgroundColor: '#fff',
  },
  multiline: {
    minHeight: 120,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  error: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
});

export default React.memo(Input);
