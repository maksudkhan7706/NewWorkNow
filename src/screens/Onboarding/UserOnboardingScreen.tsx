import React from "react";
import { StyleSheet, View, Text } from "react-native";

const UserOnboarding = () => {
  return (
    <View style={styles.container}>
      <Text>This is on boarding page</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default UserOnboarding;
