import React from "react";
import { Image, Text, View, ActivityIndicator } from "react-native";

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
      <ActivityIndicator size={"large"} color={"#FCA921"} />
      <Text> {text}</Text>
    </View>
  );
};

export default Loading;
