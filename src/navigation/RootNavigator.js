import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import {
    NavigationContainer,
    DefaultTheme,
    DarkTheme,
} from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';

export default function RootNavigator() {
    const { user, isVerified, initializing } = useAuth();
    const { theme, isThemeReady } = useTheme();

    const navigationTheme = {
        ...(theme.isDark ? DarkTheme : DefaultTheme),
        colors: {
            ...(theme.isDark ? DarkTheme.colors : DefaultTheme.colors),
            primary: theme.accent,
            background: theme.background,
            card: theme.surface,
            text: theme.text,
            border: theme.border,
            notification: theme.accent,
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
    },
});