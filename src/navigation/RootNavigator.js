import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import {
    NavigationContainer,
    DefaultTheme,
    DarkTheme,
} from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FONTS } from '../utils/typography';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';

export default function RootNavigator() {
    const { user, isVerified, initializing } = useAuth();
    const { theme, isThemeReady } = useTheme();

    const baseTheme = theme.isDark ? DarkTheme : DefaultTheme;

    const navigationTheme = {
        ...baseTheme,
        colors: {
            ...baseTheme.colors,
            primary: theme.accent,
            background: theme.background,
            card: theme.surface,
            text: theme.text,
            border: theme.border,
            notification: theme.accent,
        },
        fonts: {
            ...baseTheme.fonts,
            regular: { fontFamily: FONTS.regular, fontWeight: '400' },
            medium: { fontFamily: FONTS.medium, fontWeight: '500' },
            bold: { fontFamily: FONTS.bold, fontWeight: '700' },
            heavy: { fontFamily: FONTS.extrabold, fontWeight: '800' },
        },
    };

    if (initializing || !isThemeReady) {
        return (
            <View style={[styles.loader, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.accent} />
                <Text style={[styles.loaderText, { color: theme.textMuted }]}>
                    Loading Quiz Maker...
                </Text>
            </View>
        );
    }

    return (
        <NavigationContainer theme={navigationTheme}>
            {!user ? (
                <AuthStack isUnverified={false} />
            ) : !isVerified ? (
                <AuthStack isUnverified={true} />
            ) : (
                <MainTabs />
            )}
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    loader: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    loaderText: {
        fontSize: 14,
        fontFamily: FONTS.medium,
    },
});