import React from 'react';
import { Easing, Platform, StyleSheet, View } from 'react-native';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
    CardStyleInterpolators,
    createStackNavigator,
} from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { hapticSelection } from '../utils/haptics';
import { FONTS } from '../utils/typography';
import HomeFeedScreen from '../screens/explore/HomeFeedScreen';
import QuizDetailScreen from '../screens/explore/QuizDetailScreen';
import QuizRunnerScreen from '../screens/explore/QuizRunnerScreen';
import ResultRateScreen from '../screens/explore/ResultRateScreen';
import CreateHubScreen from '../screens/create/CreateHubScreen';
import AiGeneratorScreen from '../screens/create/AiGeneratorScreen';
import QuizEditorScreen from '../screens/create/QuizEditorScreen';
import ProfileHistoryScreen from '../screens/profile/ProfileHistoryScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';

const Tab = createBottomTabNavigator();
const ExploreStackNav = createStackNavigator();
const CreateStackNav = createStackNavigator();
const ProfileStackNav = createStackNavigator();

const HIDE_TAB_BAR_ROUTES = new Set(['QuizRunner', 'ResultRate']);

const FAST_TRANSITION_SPEC = {
    open: {
        animation: 'timing',
        config: {
            duration: 200,
            easing: Easing.out(Easing.cubic),
        },
    },
    close: {
        animation: 'timing',
        config: {
            duration: 170,
            easing: Easing.inOut(Easing.cubic),
        },
    },
};

function useStackScreenOptions() {
    const { theme } = useTheme();
    return {
        headerStyle: {
            backgroundColor: theme.surface,
            elevation: 0,
            shadowOpacity: 0,
        },
        headerTintColor: theme.text,
        headerTitleStyle: {
            fontFamily: FONTS.bold,
            fontSize: 17,
        },
        headerRightContainerStyle: {
            paddingRight: 16,
        },
        headerShadowVisible: false,
        headerBackTitleVisible: false,
        detachPreviousScreen: false,
        transitionSpec: FAST_TRANSITION_SPEC,
        cardStyle: { backgroundColor: theme.background },
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
    };
}

function ExploreStack() {
    const screenOptions = useStackScreenOptions();
    return (
        <ExploreStackNav.Navigator screenOptions={screenOptions}>
            <ExploreStackNav.Screen
                name="HomeFeed"
                component={HomeFeedScreen}
                options={{ headerShown: false }}
            />
            <ExploreStackNav.Screen
                name="QuizDetail"
                component={QuizDetailScreen}
                options={{
                    title: 'Quiz Details',
                    cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
                }}
            />
            <ExploreStackNav.Screen
                name="QuizRunner"
                component={QuizRunnerScreen}
                options={{
                    title: 'Taking Quiz',
                    gestureEnabled: false,
                    cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS,
                }}
            />
            <ExploreStackNav.Screen
                name="ResultRate"
                component={ResultRateScreen}
                options={{
                    title: 'Quiz Results',
                    headerLeft: () => null,
                    gestureEnabled: false,
                    cardStyleInterpolator: CardStyleInterpolators.forFadeFromBottomAndroid,
                }}
            />
        </ExploreStackNav.Navigator>
    );
}

function CreateStack() {
    const screenOptions = useStackScreenOptions();
    return (
        <CreateStackNav.Navigator screenOptions={screenOptions}>
            <CreateStackNav.Screen
                name="CreateHub"
                component={CreateHubScreen}
                options={{ title: 'Create Quiz' }}
            />
            <CreateStackNav.Screen
                name="AiGenerator"
                component={AiGeneratorScreen}
                options={{
                    title: 'Generate with AI',
                    cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
                }}
            />
            <CreateStackNav.Screen
                name="QuizEditor"
                component={QuizEditorScreen}
                options={{
                    title: 'Quiz Editor',
                    cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS,
                }}
            />
        </CreateStackNav.Navigator>
    );
}

function ProfileStack() {
    const screenOptions = useStackScreenOptions();
    return (
        <ProfileStackNav.Navigator screenOptions={screenOptions}>
            <ProfileStackNav.Screen
                name="ProfileHistory"
                component={ProfileHistoryScreen}
                options={{ title: 'Profile' }}
            />
            <ProfileStackNav.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    title: 'Settings',
                    cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
                }}
            />
            <ProfileStackNav.Screen
                name="QuizEditor"
                component={QuizEditorScreen}
                options={{
                    title: 'Edit Quiz',
                    cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS,
                }}
            />
        </ProfileStackNav.Navigator>
    );
}

export default function MainTabs() {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const bottomPad = Math.max(insets.bottom, 8);
    const baseTabBarStyle = {
        backgroundColor: theme.surface,
        borderTopColor: theme.border,
        borderTopWidth: 1,
        height: 60 + bottomPad,
        paddingTop: 6,
        paddingBottom: bottomPad,
        ...(!theme.isDark
            ? Platform.select({
                ios: {
                    shadowColor: '#000000',
                    shadowOffset: { width: 0, height: -2 },
                    shadowOpacity: 0.06,
                    shadowRadius: 8,
                },
                android: {
                    elevation: 8,
                },
                default: {},
            })
            : {}),
    };

    return (
        <Tab.Navigator
            screenListeners={{
                tabPress: () => hapticSelection(),
            }}
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarHideOnKeyboard: true,
                tabBarActiveTintColor: theme.accent,
                tabBarInactiveTintColor: theme.textMuted,
                tabBarStyle: baseTabBarStyle,
                tabBarLabelStyle: {
                    fontFamily: FONTS.semibold,
                    fontSize: 11.5,
                    marginTop: 2,
                },
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName = 'compass-outline';
                    if (route.name === 'ExploreTab') {
                        iconName = focused ? 'compass' : 'compass-outline';
                    } else if (route.name === 'CreateTab') {
                        iconName = focused ? 'add-circle' : 'add-circle-outline';
                    } else if (route.name === 'ProfileTab') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return (
                        <View
                            style={[
                                styles.iconPill,
                                focused && { backgroundColor: theme.accentSoft },
                            ]}
                        >
                            <Ionicons name={iconName} size={size - 1} color={color} />
                        </View>
                    );
                },
            })}
        >
            <Tab.Screen
                name="ExploreTab"
                component={ExploreStack}
                options={({ route }) => {
                    const nestedRoute =
                        getFocusedRouteNameFromRoute(route) ?? 'HomeFeed';
                    return {
                        title: 'Explore',
                        tabBarStyle: HIDE_TAB_BAR_ROUTES.has(nestedRoute)
                            ? { display: 'none' }
                            : baseTabBarStyle,
                    };
                }}
            />
            <Tab.Screen
                name="CreateTab"
                component={CreateStack}
                options={{ title: 'Create' }}
            />
            <Tab.Screen
                name="ProfileTab"
                component={ProfileStack}
                options={{ title: 'Profile' }}
            />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    iconPill: {
        width: 46,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
});