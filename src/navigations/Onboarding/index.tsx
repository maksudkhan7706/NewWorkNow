import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import OnboardingScreen from "@/screens/Onboarding";

const Stack = createNativeStackNavigator();

export default function RootLayout() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="OnBoarding">
            <Stack.Screen name="OnBoarding" component={OnboardingScreen} />
        </Stack.Navigator>
    );
}
