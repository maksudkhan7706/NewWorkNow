import { ImageSourcePropType, ImageBackground, ScrollView, StyleSheet } from 'react-native';
import React, { ReactNode } from 'react';
import { SafeAreaView } from 'react-native';

interface BlurContainerProps {
    children: ReactNode;
    backgroundImage?: ImageSourcePropType;
}

const BlurContainer = ({ children, backgroundImage = require("@/assets/images/statusBarBackground.png") }: BlurContainerProps) => {
    return (
        <ImageBackground
            source={backgroundImage}
            resizeMode="cover"
            blurRadius={10}
            style={{
                flex: 1,
            }}
        >
            <SafeAreaView style={styles.container}>
                <ScrollView contentContainerStyle={styles.scrollContentContainer}>
                    {children}

                </ScrollView>
            </SafeAreaView>
        </ImageBackground>
    )
}

export default BlurContainer

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    scrollContentContainer: {
        flexGrow: 1,
    },
})