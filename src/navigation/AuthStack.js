import React from 'react';
import {
    CardStyleInterpolators,
    createStackNavigator,
} from '@react-navigation/stack';
import { useTheme } from '../context/ThemeContext';
import { FONTS } from '../utils/typography';
import LoginScreen from '../screens/auth/LoginScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import VerifyEmailScreen from '../screens/auth/VerifyEmailScreen';

const Stack = createStackNavigator();

export default function AuthStack({ isUnverified }) {
    const { theme } = useTheme();

    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: {
                    backgroundColor: theme.background,
                    elevation: 0,
                    shadowOpacity: 0,
                },
                headerTintColor: theme.text,
                headerTitleStyle: {
                    fontFamily: FONTS.bold,
                    fontSize: 16,
                },
                headerShadowVisible: false,
                headerBackTitleVisible: false,
                cardStyle: { backgroundColor: theme.background },
                cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
            }}
        >
            {isUnverified ? (
                <Stack.Screen
                    name="VerifyEmail"
                    component={VerifyEmailScreen}
                    options={{ headerShown: false }}
                />
            ) : (
                <>
                    <Stack.Screen
                        name="Login"
                        component={LoginScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="SignUp"
                        component={SignUpScreen}
                        options={{ title: '' }}
                    />
                    <Stack.Screen
                        name="ForgotPassword"
                        component={ForgotPasswordScreen}
                        options={{ title: '' }}
                    />
                </>
            )}
        </Stack.Navigator>
    );
}