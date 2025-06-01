import React from "react";
import { StyleSheet, View, Dimensions, ViewStyle } from "react-native";
import { TextInput, TextInputProps } from "react-native";
import Typography from "./Typography";
const { height, width } = Dimensions.get("window");

interface ICustomInputProps {
  style?: ViewStyle;
  password?: boolean;
  placeholder?: string;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  error?: string;
  rightIcon?: React.ReactNode;
  leftIcon?: React.ReactNode;
  ref?: React.RefObject<TextInput>;
  onChangeText?: (text: string) => void;
}

export type CustomInputProps = TextInputProps & ICustomInputProps;

const CustomTextInput = ({
  style,
  password,
  placeholder,
  keyboardType,
  value,
  placeholderTextColor = "#ABAAAA",
  onChangeText,
  ...restProps
}: CustomInputProps) => {
  return (
    <View>
      <View style={[styles.inputContainer, style]}>
        {restProps.leftIcon && (
          <View>
            {restProps.leftIcon}
          </View>
        )}
        <TextInput
          style={styles.input}
          value={value}
          placeholder={placeholder}
          onChangeText={onChangeText}
          secureTextEntry={password}
          keyboardType={keyboardType}
          placeholderTextColor={"#ABAAAA"}
          autoCapitalize="none"
          {...restProps}
        />
        {restProps.rightIcon && (
          <View>
            {restProps.rightIcon}
          </View>
        )}
      </View>
      {restProps.error && (
        <Typography fontSize={13} style={{ color: 'red' }}>
          {restProps.error}
        </Typography>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#C1C7D0",
    backgroundColor: "#ffffff",
    borderRadius: width * 0.02,
    paddingHorizontal: "5%",
    height: 50
  },
  input: {
    flex: 1,
    height: height * 0.065,
    color: "#000000",
  },
});

export default CustomTextInput;
