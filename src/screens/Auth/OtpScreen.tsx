import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import { NavigationProp, useNavigation, useRoute } from "@react-navigation/native";
import { OtpInput } from 'react-native-otp-entry';
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import AuthWrapper from "@/components/wrapper/AuthWrapper";
import SocialsLogin from "@/components/Socials";
import Loading from "@/components/ui/Loading";
import Typography from "@/components/ui/Typography";

import {
  verifyOtp as verifyOtpSchema,
} from "@/utils/validations/formValidation/userAuth";
import { RootStackParamList } from "@/utils/intefaces";

import {
  useLoginWithOtpMutation,
  useVerifyOtpMutation,
} from "@/services/user.Service";

const { width, height } = Dimensions.get("window");

type RouteParams = {
  email?: string;
  purpose?: string;
};

const LoginWithPhone = () => {
  const [
    verifyOtpMutation,
    { isLoading: isVerifyOtpLoading },
  ] = useVerifyOtpMutation();
  const [loginWithOtp, { isLoading: isOtpLoading }] = useLoginWithOtpMutation();
  const isLoading = isVerifyOtpLoading || isOtpLoading;

  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute();
  const { email = "", purpose = "JobSeekers" } = route.params as RouteParams;

  const {
    control,
    handleSubmit,
    clearErrors,
    getValues,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { otp: "" },
  });

  const onSubmit = async () => {
    try {
      const otpValue = getValues("otp");
      const payload = { otp: parseInt(otpValue), email };
      const response = await verifyOtpMutation(payload).unwrap();
      if (response.success) {
        navigation.navigate("HomeScreen", { purpose });
      }
    } catch (err: any) {
      if (err?.status === 404) {
        setError("otp", { type: "manual", message: "Invalid OTP entered" });
      } else if (err?.status === 410) {
        setError("otp", { type: "manual", message: "OTP expired" });
      } else {
        setError("otp", { type: "manual", message: "Internal server error" });
      }
    }
  };

  const resendOtp = async () => {
    try {
      const response = await loginWithOtp({ email }).unwrap();
      if (response.success) {
        clearErrors(); // Clear any error messages
      }
    } catch (err) {
      console.error("Resend OTP error:", err);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <AuthWrapper>
        <Typography style={styles.title}>
          Sign in to your Account as
          {purpose === "JobSeekers" ? " Gig seeker" : " Gig Lister"}
        </Typography>

        <View style={styles.container}>
          <Typography style={styles.label}>
            Enter OTP sent to your {email ? `email ${email}` : " phone"}
          </Typography>

          <Controller
            control={control}
            name="otp"
            render={({ field: { onChange, value } }) => (
              <OtpInput
                numberOfDigits={6}
                placeholder="******"
                onTextChange={onChange}
                type="numeric"
              />
            )}
          />
          {errors.otp?.message && (
            <Text style={styles.errorText}>{errors.otp.message}</Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
        >
          <Typography style={styles.loginButtonText}>Verify</Typography>
        </TouchableOpacity>

        {errors.otp?.message === "OTP expired" && (
          <TouchableOpacity style={styles.resendButton} onPress={resendOtp}>
            <Text style={styles.resendButtonText}>Resend OTP</Text>
          </TouchableOpacity>
        )}

        <SocialsLogin
          noAccounctStyle={{
            marginTop: height * 0.22,
          }}
          purpose={purpose}
        />
      </AuthWrapper>

      {isLoading && (
        <View
          style={[StyleSheet.absoluteFillObject, styles.loadingOverlay]}
          pointerEvents="none"
        >
          <Loading />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: width * 0.085,
    fontWeight: "bold",
    textAlign: "left",
    marginBottom: height * 0.005,
    color: "#15443F",
    marginVertical: height * 0.11,
  },
  loadingOverlay: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  loginButton: {
    backgroundColor: "#FFB300",
    height: 48,
    borderRadius: width * 0.02,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: height * 0.01,
    marginTop: 10,
  },
  loginButtonText: {
    color: "black",
    fontSize: width * 0.045,
  },
  resendButton: {
    backgroundColor: "#FF6347",
    paddingVertical: height * 0.02,
    borderRadius: width * 0.02,
    alignItems: "center",
    marginBottom: height * 0.01,
  },
  resendButtonText: {
    color: "white",
    fontSize: width * 0.045,
  },
  container: {
    marginTop: 20,
    alignItems: "center",
  },
  label: {
    marginBottom: 30,
    fontSize: 16,
    color: "#4A4A4A",
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 10,
  },
  underlineStyleBase: {
    width: 40,
    height: 45,
    borderWidth: 1,
    borderColor: "#ccc",
    color: "#000",
  },
  underlineStyleHighLighted: {
    borderColor: "#000",
  },
});

export default LoginWithPhone;
