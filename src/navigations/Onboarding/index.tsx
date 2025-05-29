import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AuthScreen from "../Auth";
import OnboardingScreen from "../Onboarding";

const Stack = createNativeStackNavigator();

export default function RootLayout() {
    return (
        <NavigationContainer >
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Auth" component={AuthScreen} />
                {/* <Stack.Screen name="Onboarding" component={OnboardingScreen} /> */}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
