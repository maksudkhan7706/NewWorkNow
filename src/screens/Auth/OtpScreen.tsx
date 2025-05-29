import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  TextInput,
} from "react-native";
import {  useRoute } from "@react-navigation/native";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  verifyOtp,
  VerifyOtp,
} from "../../../utils/validations/formValidation/userAuth";
import AuthWrapper from "../../../components/wrapper/AuthWrapper";
import {
  useLoginWithOtpMutation,
  useVerifyOtpMutation,
} from "../../../services/user.Service";
import SocialsLogin from "../../../components/Socials";
import Loading from "../../../components/ui/Loading";

const { width, height } = Dimensions.get("window");

type ErrorType = {
  status: number;
  message: string;
};

const LoginWithPhone = () => {
  const [
    verifyOtpMutation,
    { data, isSuccess, isError, isLoading: isVerifyOtpLoading, error },
  ] = useVerifyOtpMutation();
  const [loginWithOtp, { isLoading: isOtpLoading }] = useLoginWithOtpMutation();
  const isLoading = isVerifyOtpLoading || isOtpLoading;
  const {
    setError,
    formState: { errors },
  } = useForm<VerifyOtp>({
    resolver: zodResolver(verifyOtp),
  });
  const [otpError, setOtpError] = useState<Partial<ErrorType>>();
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const refInputs = useRef<TextInput[]>([]);
  const router = useRoute();

  const purpose = router.params?.purpose || "JobSeekers";
  const email = router.params?.email || "";


  const handleChangeText = (text: string, index: number) => {
    if (text.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = text;
      setOtp(newOtp);

      // Automatically focus next input
      if (text && index < otp.length - 1) {
        refInputs.current[index + 1]?.focus();
      }
    }
  };

  const onSubmit = async () => {
    try {
      const otpValue = otp.join("");
      const payload = { otp: parseInt(otpValue), email: email as string };
      const response = await verifyOtpMutation(payload).unwrap();
      if (response.success) {
        router.push("/(onboarding)/UserOnboardingScreen");
      }
    } catch (err: any) {
      if (err?.status === 404) {
        setOtpError({ status: 404, message: "Invalid OTP entered" });
      } else if (err?.status === 410) {
        setOtpError({ status: 410, message: "OTP expired" });
      } else {
        setOtpError({ status: 500, message: "Internal server error" });
      }
    }
  };

  // Resend OTP logic
  const resendOtp = async () => {
    try {
      const response = await loginWithOtp({ email }).unwrap();
      if (response.success) {
        setOtpError(undefined); // Reset any existing errors
      }
    } catch (err: any) {
      console.error("Error resending OTP:", err);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <AuthWrapper>
        <Text style={styles.title}>
          Sign in to your Account as
          {purpose === "JobSeekers" ? "Gig seeker" : "Gig Lister"}
        </Text>

        <View style={styles.container}>
          <Text style={styles.label}>
            Enter OTP sent to your
            {email ? ` email ${email}` : " phone +91 9828098280"}
          </Text>
          <View style={styles.otpContainer}>
            {otp.map((_, index) => (
              <TextInput
                key={index}
                style={styles.input}
                keyboardType="number-pad"
                maxLength={1}
                value={otp[index]}
                onChangeText={(text) => handleChangeText(text, index)}
                ref={(input) => (refInputs.current[index] = input!)}
              />
            ))}
          </View>
        </View>

        {otpError?.status && (
          <Text style={styles.errorText}>{otpError.message}</Text>
        )}

        <TouchableOpacity
          style={styles.loginButton}
          onPress={onSubmit}
          disabled={isLoading}
        >
          <Text style={styles.loginButtonText}>Verify</Text>
        </TouchableOpacity>

        {otpError?.status === 410 && (
          <TouchableOpacity style={styles.resendButton} onPress={resendOtp}>
            <Text style={styles.resendButtonText}>Resend OTP</Text>
          </TouchableOpacity>
        )}

        <SocialsLogin purpose={purpose} />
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
    paddingHorizontal: "2%",
    marginVertical: height * 0.11,
  },
  loadingOverlay: {
    backgroundColor: "rgba(0, 0, 0, 0.5)", // Semi-transparent black
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10, // Ensure it appears above all other components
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
  resendButton: {
    backgroundColor: "#FF6347", // Red color for resend button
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
    padding: 10,
    marginTop: 30,
    marginBottom: 10,
    alignItems: "center",
  },
  label: {
    marginBottom: 30,
    fontSize: 16,
    color: "#4A4A4A",
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  input: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderRadius: 10,
    borderColor: "#E0E0E0",
    textAlign: "center",
    fontSize: 18,
    marginHorizontal: 4,
    backgroundColor: "#F5F5F5",
  },
  errorText: {
    color: "red",
    marginTop: 5,
  },
});

export default LoginWithPhone;
