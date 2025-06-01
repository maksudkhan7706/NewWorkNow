import { useNavigation } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import React from "react";
import { Dimensions, TouchableOpacity, View } from "react-native";

const { width } = Dimensions.get("window"); // Get screen dimensions

type BackArrowProps = {
};

const BackArrow: React.FC<BackArrowProps> = ({  }) => {
  const navigation = useNavigation();

  return (
    <View>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={width * 0.06} color="black" />
      </TouchableOpacity>
    </View>
  );
};

export default BackArrow;
