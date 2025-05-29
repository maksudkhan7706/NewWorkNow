import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TextInput,
} from "react-native";
import { CountryPicker } from "react-native-country-codes-picker";
import { Controller, useForm } from "react-hook-form";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
const { width, height } = Dimensions.get("window");
import { zodResolver } from "@hookform/resolvers/zod";
import {
  loginWithPhoneSchema,
  UserLoginWithPhoneCredentials,
} from "../../../utils/validations/formValidation/userAuth";
import AuthWrapper from "../../../components/wrapper/AuthWrapper";
import { useLoginMutation } from "../../../services/user.Service";
import Loading from "../../../components/ui/Loading";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import GoogleSignInButton from "../../../components/auth/GoogleLogin";


const LoginWithPhone = () => {
  const [login, { data, isSuccess, isError, isLoading, error }] =
    useLoginMutation();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UserLoginWithPhoneCredentials>({
    resolver: zodResolver(loginWithPhoneSchema),
  });

  const [countryPickerVisible, setCountryPickerVisible] =
    useState<boolean>(false);
  const [countryCode, setCountryCode] = useState<string>("+91");
  type LoginWithPhoneRouteParams = {
    purpose?: string;
  };

  const route = useRoute<RouteProp<Record<string, LoginWithPhoneRouteParams>, string>>();
  const navigation = useNavigation<any>();

  const purpose = (route.params as LoginWithPhoneRouteParams)?.purpose || "JobSeekers";

  const onSubmit = async (userData: UserLoginWithPhoneCredentials) => {
    try {
      console.log("Login Successful:", userData);
    } catch (error) {
      console.log(error);
      if (error?.status === 400) {
        const errorDetails = error?.data?.message;
        console.error("Error 400:", errorDetails);
      } else {
        console.error("Login Error:", error);
      }
    }
  };

  return isLoading ? (
    <div>
      <Loading />
    </div>
  ) : (
    <AuthWrapper>
      <Text style={styles.title}>
        Sign in to your Account as
        {purpose === "JobSeekers" ? "Gig seeker" : "Gig Lister"}
      </Text>

      <Text style={styles.subtitle}>
        Enter your phone and verify OTP to login
      </Text>

      <View style={styles.loginOptions}>
        <Text style={styles.loginOptionsText}>Enter your details</Text>
        <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
          <Text style={styles.phoneLink}>Continue with Email</Text>
        </TouchableOpacity>
      </View>

      <Controller
        control={control}
        render={({ field: { onChange, value } }) => (
          <View style={styles.phoneInputContainer}>
            <TouchableOpacity
              onPress={() => setCountryPickerVisible(true)}
              style={styles.countryCodeContainer}
            >
              <Text style={styles.countryCodeText}>{countryCode}</Text>
            </TouchableOpacity>

            <CountryPicker
              show={countryPickerVisible}
              lang="en"
              inputPlaceholder="Choose your country"
              initialState={"+91"}
              style={{
                modal: {
                  height: 500,
                },
              }}
              pickerButtonOnPress={(country) => {
                setCountryCode(country.dial_code);
                setCountryPickerVisible(false);
              }}
              onBackdropPress={() => setCountryPickerVisible(false)}
            />

            <TextInput
              style={styles.phoneNumberInput}
              placeholder="Phone Number"
              keyboardType="phone-pad"
              onChangeText={onChange}
            />
          </View>
        )}
        name="phone_number"
        rules={{
          required: "Phone number is required",
          pattern: {
            value: /^[0-9]{10,15}$/, // Adjust regex to your needs
            message: "Enter a valid phone number",
          },
        }}
      />

      {errors.phone_number && (
        <Text style={{ color: "red" }}>This is required.</Text>
      )}

      {/* Log In Button */}
      <TouchableOpacity
        style={styles.loginButton}
        onPress={handleSubmit(onSubmit)}
      >
        <Text style={styles.loginButtonText}>Send OTP</Text>
      </TouchableOpacity>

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
        <Text style={styles.signUpText}>Don’t have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('SignupScreen', { purpose })}>
          <Text style={styles.signUpLink}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </AuthWrapper>
  );
};

const styles = StyleSheet.create({
  loginOptions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: height * 0.025,
    paddingHorizontal: "2%",
  },
  title: {
    fontSize: width * 0.085,
    fontWeight: "bold",
    textAlign: "left",
    marginBottom: height * 0.005,
    color: "#15443F",
    paddingHorizontal: "2%",
    marginVertical: height * 0.11,
  },
  subtitle: {
    fontSize: width * 0.04,
    textAlign: "left",
    marginBottom: height * 0.05,
    color: "#15443F",
    paddingHorizontal: "2%",
  },
  loginOptionsText: {
    fontSize: width * 0.04,
    color: "#15443F",
  },
  phoneLink: {
    color: "#15443F",
    fontWeight: "bold",
    fontSize: width * 0.04,
    textDecorationLine: "underline",
  },

  loginButton: {
    backgroundColor: "#FFB300",
    paddingVertical: height * 0.02,
    borderRadius: width * 0.02,
    alignItems: "center",
    marginBottom: height * 0.01,
  },
  loginButtonText: {
    color: "black",
    fontSize: width * 0.045,
  },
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
    fontSize: width * 0.045,
  },
  phoneInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#ffffff",
    marginBottom: height * 0.025,
  },
  countryCodeContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
    borderRightWidth: 1,
    borderRightColor: "#E0E0E0",
  },
  countryCodeText: {
    fontSize: 16,
    color: "#4F4F4F",
  },
  phoneNumberInput: {
    flex: 1,
    fontSize: 16,
    paddingLeft: 10,
    color: "#4F4F4F",
  },
});

export default LoginWithPhone;
