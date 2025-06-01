import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AuthNavigator from "@/navigations/Auth";
import OnboardingNavigator from "@/navigations/Onboarding";
import { NavigationContainer } from "@react-navigation/native";

const Stack = createNativeStackNavigator();


export default function MainStack() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Auth">
        <Stack.Screen name="Auth" component={AuthNavigator} />
        <Stack.Screen name="OnboardingFlow" component={OnboardingNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
