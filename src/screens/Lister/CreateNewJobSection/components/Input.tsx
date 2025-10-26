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
  label: {fontSize: 14, marginVertical: 4, fontWeight: '200'},
  inputWrapper: {marginBottom: 12},
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: '#000',
  },
  multiline: {height: 150, textAlignVertical: 'top'},
  error: {color: 'red', fontSize: 12, marginTop: 2},
});

export default React.memo(Input);
