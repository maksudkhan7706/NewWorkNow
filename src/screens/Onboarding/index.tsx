import React from "react";
import { StyleSheet, View } from "react-native";

import Typography from "@/components/ui/Typography";

const UserOnboarding = () => {
  return (
    <View style={styles.container}>
      <Typography>This is on boarding page</Typography>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default UserOnboarding;
