import React from "react";
import {
  KeyboardAvoidingView,
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Platform,
  Dimensions,
} from "react-native";
import { ScrollView } from "react-native";
import BackArrow from "../ui/BackArrow";

const { width, height } = Dimensions.get("window");

type AuthWrapperProps = {
  children: React.ReactNode;
};
const AuthWrapper = ({ children }: AuthWrapperProps) => {
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <TouchableOpacity style={styles.backButton}>
          <BackArrow redirectUrl={"/"}></BackArrow>
        </TouchableOpacity>
        <View>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: "1%",
    backgroundColor: "#EDF1F3",
    justifyContent: "center",
    color: "#15443F",
  },
  scrollContainer: {
    paddingHorizontal: "5%",
    justifyContent: "center",
    paddingBottom: 50,
  },
  backButton: {
    position: "absolute",
    top: height * 0.06,
    left: "5%",
    paddingHorizontal: "2%",
  },
});

export default AuthWrapper;
