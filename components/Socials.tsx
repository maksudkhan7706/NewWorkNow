import FontAwesome from "react-native-vector-icons/FontAwesome";
import { useNavigation } from "@react-navigation/native";
import React from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Dimensions,
  Text,
} from "react-native";
import GoogleSignInButton from "./auth/GoogleLogin";
const { width, height } = Dimensions.get("window");

type SocialProps = {
  purpose: string | string[];
  page?: string;
};

const SocialsLogin = ({ purpose, page }: SocialProps) => {
  const navigation = useNavigation<any>();

  return (
    <View>
      {/* Or Divider */}
      <View style={styles.orContainer}>
        <View style={styles.line} />
        <Text style={styles.orText}>Or</Text>
        <View style={styles.line} />
      </View>

      {/* Social Login Buttons */}
      <TouchableOpacity style={styles.socialButton}>
        <FontAwesome name="google" size={width * 0.06} color="red" />
        <GoogleSignInButton />
      </TouchableOpacity>

      <TouchableOpacity style={styles.socialButton}>
        <FontAwesome name="facebook" size={width * 0.06} color="blue" />
        <Text style={styles.socialButtonText}>Continue with Facebook</Text>
      </TouchableOpacity>

      {/* Sign Up Link */}
      <View style={styles.signUpContainer}>
        <Text style={styles.signUpText}>
          {page === "register"
            ? "Already have an account? "
            : "Don’t have an account? "}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate(
          page === "register"
            ? "/(auth)/LoginScreen"
            : "/(auth)/SignupScreen",
          { purpose }
        )}
        >
          <Text style={styles.signUpLink}>
            {page === "register" ? "Sign in" : "Sign up"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  orContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: height * 0.02,
  },
  line: {
    flex: 1,
    height: 0.5,
    backgroundColor: "#C1C7D0",
  },
  orText: {
    marginHorizontal: width * 0.03,
    color: "#5E6C84",
  },
  socialButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#C1C7D0",
    borderRadius: width * 0.02,
    paddingVertical: height * 0.015,
    paddingHorizontal: "5%",
    marginBottom: height * 0.02,
    textAlign: "center",
  },
  socialButtonText: {
    marginLeft: width * 0.03,
    fontWeight: "bold",
    fontSize: width * 0.045,
    textAlign: "center",
  },
  signUpContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: height * 0.03,
    textAlign: "center",
  },
  signUpText: {
    color: "#5E6C84",
    fontSize: width * 0.04,
  },
  signUpLink: {
    color: "#5184EB",
    fontWeight: "bold",
    fontSize: width * 0.04,
  },
});

export default SocialsLogin;
