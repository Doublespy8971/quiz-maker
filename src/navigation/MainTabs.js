import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import PlaceholderScreen from '../components/PlaceholderScreen';
import HomeFeedScreen from '../screens/explore/HomeFeedScreen';
import QuizDetailScreen from '../screens/explore/QuizDetailScreen';
import QuizRunnerScreen from '../screens/explore/QuizRunnerScreen';
import ResultRateScreen from '../screens/explore/ResultRateScreen';

const Tab = createBottomTabNavigator();
const ExploreStackNav = createNativeStackNavigator();
const CreateStackNav = createNativeStackNavigator();
const ProfileStackNav = createNativeStackNavigator();

function useStackScreenOptions() {
    const { theme } = useTheme();
    return {
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.background },
    };
}

const makePlaceholder = (title) => () => <PlaceholderScreen title={title} />;

function ExploreStack() {
    const screenOptions = useStackScreenOptions();
    return (
        <ExploreStackNav.Navigator screenOptions={screenOptions}>
            <ExploreStackNav.Screen
                name="HomeFeed"
                component={HomeFeedScreen}
                options={{ title: 'Explore Quizzes' }}
            />
            <ExploreStackNav.Screen
                name="QuizDetail"
                component={QuizDetailScreen}
                options={{ title: 'Quiz Details' }}
            />
            <ExploreStackNav.Screen
                name="QuizRunner"
                component={QuizRunnerScreen}
                options={{ title: 'Taking Quiz' }}
            />
            <ExploreStackNav.Screen
                name="ResultRate"
                component={ResultRateScreen}
                options={{ title: 'Quiz Results', headerBackVisible: false }}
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
                component={makePlaceholder('Create Hub')}
                options={{ title: 'Create Quiz' }}
            />
            <CreateStackNav.Screen
                name="AiGenerator"
                component={makePlaceholder('AI Generator')}
                options={{ title: 'Generate with AI' }}
            />
            <CreateStackNav.Screen
                name="QuizEditor"
                component={makePlaceholder('Quiz Editor')}
                options={{ title: 'Quiz Editor' }}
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
                component={makePlaceholder('Profile & History')}
                options={{ title: 'Profile' }}
            />
            <ProfileStackNav.Screen
                name="Settings"
                component={makePlaceholder('Settings')}
                options={{ title: 'Settings' }}
            />
        </ProfileStackNav.Navigator>
    );
}

export default function MainTabs() {
    const { theme } = useTheme();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: theme.accent,
                tabBarInactiveTintColor: theme.textMuted,
                tabBarStyle: {
                    backgroundColor: theme.surface,
                    borderTopColor: theme.border,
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
                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen
                name="ExploreTab"
                component={ExploreStack}
                options={{ title: 'Explore' }}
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