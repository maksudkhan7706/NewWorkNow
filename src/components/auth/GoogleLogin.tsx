import React, { useEffect } from "react";
import { StyleSheet, Alert, TouchableOpacity, Dimensions } from "react-native";
import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";

import Typography from "@/components/ui/Typography";

const { width } = Dimensions.get("window");

const GoogleSignInButton = () => {
  useEffect(() => {
    GoogleSignin.configure({
      webClientId: "548472915080-3m3n54lacu62t9bsug3rrroc90ssdh5f.apps.googleusercontent.com", // client ID of type WEB for your server. Required to get the `idToken` on the user object, and for offline access.
      offlineAccess: true, // if you want to access Google API on behalf of the user FROM YOUR SERVER
      forceCodeForRefreshToken: false, // [Android] related to `serverAuthCode`, read the docs link below *.
      iosClientId: "868183199792-cu5s0j82bhnuh6vt1iljo7cjfdmjn9ff.apps.googleusercontent.com", // [iOS] if you want to specify the client ID of type iOS (otherwise, it is taken from GoogleService-Info.plist)
      profileImageSize: 120,
    });
  }, []);

  const signInWithGoogle = async () => {
    try {
      await GoogleSignin.hasPlayServices(); // Ensure Google Play services are available
      const userInfo: any = await GoogleSignin.signIn();
      console.log("User Info:", userInfo);
      Alert.alert("Welcome", `Hello ${userInfo.user.name}!`);
    } catch (error) {
      console.error(error);
      if (typeof error === "object" && error !== null && "code" in error) {
        const err = error as { code: string };
        if (err.code === statusCodes.SIGN_IN_CANCELLED) {
          Alert.alert("Cancelled", "User cancelled the login process.");
        } else if (err.code === statusCodes.IN_PROGRESS) {
          Alert.alert("In Progress", "Login is already in progress.");
        } else if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
          Alert.alert("Error", "Google Play Services is not available.");
        } else {

          Alert.alert("Error", "An unknown error occurred." + JSON.stringify(err));
        }
      } else {
        Alert.alert("Error", "An unknown error occurred.");
      }
    }
  };

  return (
    <TouchableOpacity style={styles.container} onPress={signInWithGoogle}>
      <Typography style={styles.buttonText}>Continue with Google</Typography>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    marginLeft: width * 0.03,
    fontWeight: "600",
    fontSize: width * 0.040,
    textAlign: "center",
  },
});

export default GoogleSignInButton;
