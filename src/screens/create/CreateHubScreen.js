import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import Card from '../../components/Card';

export default function CreateHubScreen({ navigation }) {
    const { theme } = useTheme();

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={styles.container}
        >
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text }]}>
                    Build a New Quiz
                </Text>
                <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                    Write questions yourself or generate an editable draft with your own
                    AI key.
                </Text>
            </View>

            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                    navigation.navigate('QuizEditor', {
                        mode: 'create',
                        sessionKey: String(Date.now()),
                    })
                }
            >
                <Card style={styles.optionCard}>
                    <View
                        style={[styles.iconCircle, { backgroundColor: theme.background }]}
                    >
                        <Ionicons name="create-outline" size={28} color={theme.accent} />
                    </View>
                    <View style={styles.optionBody}>
                        <Text style={[styles.optionTitle, { color: theme.text }]}>
                            Build Manually
                        </Text>
                        <Text style={[styles.optionDesc, { color: theme.textMuted }]}>
                            Start from a blank form. Add your own title, course tags, and up
                            to 50 multiple-choice questions.
                        </Text>
                    </View>
                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={theme.textMuted}
                    />
                </Card>
            </TouchableOpacity>

            <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => navigation.navigate('AiGenerator')}
            >
                <Card style={styles.optionCard}>
                    <View
                        style={[styles.iconCircle, { backgroundColor: theme.background }]}
                    >
                        <Ionicons name="sparkles-outline" size={28} color={theme.accent} />
                    </View>
                    <View style={styles.optionBody}>
                        <Text style={[styles.optionTitle, { color: theme.text }]}>
                            Generate with AI
                        </Text>
                        <Text style={[styles.optionDesc, { color: theme.textMuted }]}>
                            Turn a topic into 10–15 draft questions using your on-device API
                            key, then review and edit before publishing.
                        </Text>
                    </View>
                    <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={theme.textMuted}
                    />
                </Card>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        gap: 16,
    },
    header: {
        gap: 6,
        marginBottom: 4,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 20,
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },
    iconCircle: {
        width: 52,
        height: 52,
        borderRadius: 26,
        alignItems: 'center',
        justifyContent: 'center',
    },
    optionBody: {
        flex: 1,
        gap: 4,
    },
    optionTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    optionDesc: {
        fontSize: 13,
        lineHeight: 18,
    },
});