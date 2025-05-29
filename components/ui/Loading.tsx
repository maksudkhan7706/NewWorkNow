import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";

type LoadingProps = {
  text?: string;
  show?: boolean;
};

const Loading = ({ text, show }: LoadingProps) => {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        opacity: 1,
      }}
    >
      <Image source={require("../../assets/images/loadingScreen.gif")} />
      <Text> {text}</Text>
    </View>
  );
};

export default Loading;
