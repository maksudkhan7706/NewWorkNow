import React from "react";
import { StyleSheet, View, Dimensions, ViewStyle } from "react-native";
import { TextInput, TextInputProps } from "react-native";
const { height, width } = Dimensions.get("window");

interface ICustomInputProps {
  style?: ViewStyle;
  password?: boolean;
  placeholder?: string;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  error?: boolean;
  onChangeText?: (text: string) => void;
}

export type CustomInputProps = TextInputProps & ICustomInputProps;

const CustomTextInput = ({
  style,
  password,
  placeholder,
  keyboardType,
  value,
  error,
  onChangeText,
  ...restProps
}: CustomInputProps) => {
  return (
    <View style={[styles.inputContainer, style, error && styles.errorBorder]}>
      <TextInput
        style={styles.input}
        value={value}
        placeholder={placeholder}
        onChangeText={onChangeText}
        secureTextEntry={password}
        keyboardType={keyboardType}
        autoCapitalize="none"
        {...restProps}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#ffffff",
    borderRadius: width * 0.02,
    paddingHorizontal: "5%",
    marginBottom: height * 0.025,
  },
  input: {
    flex: 1,
    height: height * 0.065,
  },
  errorBorder: {
    borderColor: "red",
  },
});

export default CustomTextInput;
