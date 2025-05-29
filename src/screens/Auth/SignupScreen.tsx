import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { CountryPicker } from "react-native-country-codes-picker";
import Ionicons from "react-native-vector-icons/Ionicons";
import {useRoute } from "@react-navigation/native";

import CustomTextInput from "../../../components/ui/CustomTextInput";
import { useForm, Controller } from "react-hook-form";
const { width, height } = Dimensions.get("window");
import { zodResolver } from "@hookform/resolvers/zod";
import {
  registerSchema,
  UserRegisterCredentials,
} from "../../../utils/validations/formValidation/userAuth";
import AuthWrapper from "../../../components/wrapper/AuthWrapper";
import { useRegisterUserMutation } from "../../../services/user.Service";
import SocialsLogin from "../../../components/Socials";
import Loading from "../../../components/ui/Loading";

const SignupScreen = () => {
  const [registerUser, { data, isSuccess, isError, isLoading, error }] =
    useRegisterUserMutation();

  const [countryCode, setCountryCode] = useState<string>("+91");
  const [passwordVisible, setPasswordVisible] = useState<boolean>(false);
  const [countryPickerVisible, setCountryPickerVisible] =
    useState<boolean>(false);
  const router = useRoute();

  const purpose = router.params?.purpose || "JobSeekers";

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UserRegisterCredentials>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (userData: UserRegisterCredentials) => {
    try {
      userData.role = purpose === "JobSeekers" ? "job_seeker" : userData.role;

      userData.phone_number = countryCode + userData.phone_number;

      const response = await registerUser({ body: userData }).unwrap();

      if (response.success) {
        router.push("/(onboarding)/UserOnboardingScreen");
      }

      console.log("Login Successful:", response);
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

  return (
    <View style={{ flex: 1 }}>
      <AuthWrapper>
        {/* Email Input */}
        <Text style={styles.title}>
          Register as
          {purpose === "JobSeekers" ? " Gig seeker" : " Gig Lister"}
        </Text>

        <Text style={styles.subtitle}>
          Enter your email and password to log in
        </Text>

        <Controller
          control={control}
          render={({ field: { onChange, value } }) => (
            <CustomTextInput
              placeholder="First Name"
              keyboardType="default"
              onChangeText={(value) => onChange(value)}
              value={value}
              error={!!errors.first_name}
            ></CustomTextInput>
          )}
          name="first_name"
          rules={{ required: true }}
        />
        {errors.first_name && (
          <Text style={{ color: "red" }}>This is required.</Text>
        )}

        <Controller
          control={control}
          render={({ field: { onChange, value } }) => (
            <CustomTextInput
              placeholder="Last Name"
              keyboardType="default"
              onChangeText={(value) => onChange(value)}
              value={value}
              error={!!errors.last_name}
            ></CustomTextInput>
          )}
          name="last_name"
          rules={{ required: true }}
        />
        {errors.last_name && (
          <Text style={{ color: "red" }}>This is required.</Text>
        )}

        <Controller
          control={control}
          render={({ field: { onChange, value } }) => (
            <CustomTextInput
              placeholder="Company Name"
              keyboardType="default"
              onChangeText={(value) => onChange(value)}
              value={value}
              error={!!errors.company_name}
            ></CustomTextInput>
          )}
          name="company_name"
          rules={{ required: true }}
        />
        {errors.company_name && (
          <Text style={{ color: "red" }}>This is required.</Text>
        )}
        <Controller
          control={control}
          render={({ field: { onChange, value } }) => (
            <CustomTextInput
              placeholder="Work Email "
              keyboardType="email-address"
              onChangeText={(value) => onChange(value)}
              value={value}
              error={!!errors.email}
            ></CustomTextInput>
          )}
          name="email"
          rules={{ required: true }}
        />
        {errors.email && (
          <Text style={{ color: "red" }}>This is required.</Text>
        )}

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
          rules={{ required: true }}
        />

        {errors.phone_number && (
          <Text style={{ color: "red" }}>This is required.</Text>
        )}

        <Controller
          control={control}
          render={({ field: { onChange, value } }) => (
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="*******"
                onChangeText={(value) => onChange(value)}
                value={value}
                secureTextEntry={!passwordVisible}
              />
              <TouchableOpacity
                style={styles.iconContainer}
                onPress={() => setPasswordVisible(!passwordVisible)}
              >
                <Ionicons
                  name={passwordVisible ? "eye-off" : "eye"}
                  size={width * 0.06}
                  color="gray"
                />
              </TouchableOpacity>
            </View>
          )}
          name="password"
          rules={{ required: true }}
        />
        {errors.password && (
          <Text style={{ color: "red" }}>
            Password is required and should be grater then 6 letters
          </Text>
        )}

        {/* Log In Button */}
        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleSubmit(onSubmit)}
        >
          <Text style={styles.loginButtonText}>Register</Text>
        </TouchableOpacity>
        <SocialsLogin purpose={purpose} page={"register"} />
      </AuthWrapper>
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <Loading />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  countryCode: {
    fontSize: 16,
    color: "#555555",
    marginRight: 8,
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
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)", // semi-transparent black
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1, // Ensure it stays on top
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ffffff",
    backgroundColor: "#ffffff",
    borderRadius: width * 0.02,
    paddingHorizontal: "5%",
    marginBottom: height * 0.025,
  },
  input: {
    flex: 1,
    height: height * 0.065,
  },
  iconContainer: {
    paddingHorizontal: "3%",
  },
  linksContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: height * 0.03,
  },
  linkText: {
    color: "#5184EB",
    fontSize: width * 0.04,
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

export default SignupScreen;
