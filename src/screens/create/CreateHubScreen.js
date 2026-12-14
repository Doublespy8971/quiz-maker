import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import Card from '../../components/Card';
import PressableScale from '../../components/PressableScale';
import { hapticLight } from '../../utils/haptics';
import { FONTS } from '../../utils/typography';

function FeaturePill({ label, theme }) {
    return (
        <View
            style={[
                styles.featurePill,
                { backgroundColor: theme.background, borderColor: theme.border },
            ]}
        >
            <Text style={[styles.featurePillText, { color: theme.textMuted }]}>
                {label}
            </Text>
        </View>
    );
}

export default function CreateHubScreen({ navigation }) {
    const { theme } = useTheme();

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.header}>
                <Text style={[styles.kicker, { color: theme.accent }]}>
                    QUIZ STUDIO
                </Text>
                <Text style={[styles.title, { color: theme.text }]}>
                    How do you want to build?
                </Text>
                <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                    Draft questions from your notes with AI or write a custom quiz from
                    scratch.
                </Text>
            </View>

            {/* AI Generator Card */}
            <PressableScale
                activeScale={0.97}
                onPress={() => {
                    hapticLight();
                    navigation.navigate('AiGenerator');
                }}
            >
                <Card
                    style={[
                        styles.choiceCard,
                        { borderColor: theme.accent, borderWidth: 1.5 },
                    ]}
                >
                    <View style={styles.cardTopRow}>
                        <View
                            style={[
                                styles.iconBadge,
                                { backgroundColor: theme.accentSoft },
                            ]}
                        >
                            <Ionicons name="sparkles" size={26} color={theme.accent} />
                        </View>

                        <View
                            style={[styles.highlightPill, { backgroundColor: theme.accent }]}
                        >
                            <Text
                                style={[styles.highlightText, { color: theme.accentText }]}
                            >
                                FASTEST
                            </Text>
                        </View>
                    </View>

                    <View style={styles.cardCopy}>
                        <Text style={[styles.cardTitle, { color: theme.text }]}>
                            Generate with AI
                        </Text>
                        <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
                            Turn a topic, textbook photo, or lecture PDF into an editable
                            draft using your own on-device API key.
                        </Text>
                    </View>

                    <View style={styles.pillsRow}>
                        <FeaturePill label="Camera & PDF" theme={theme} />
                        <FeaturePill label="1–15 Questions" theme={theme} />
                        <FeaturePill label="Editable Draft" theme={theme} />
                    </View>

                    <View style={[styles.cardFooter, { borderTopColor: theme.border }]}>
                        <Text style={[styles.ctaText, { color: theme.accent }]}>
                            Start with AI
                        </Text>
                        <Ionicons name="arrow-forward" size={18} color={theme.accent} />
                    </View>
                </Card>
            </PressableScale>

            {/* Manual Builder Card */}
            <PressableScale
                activeScale={0.97}
                onPress={() => {
                    hapticLight();
                    navigation.navigate('QuizEditor', {
                        mode: 'create',
                        sessionKey: String(Date.now()),
                    });
                }}
            >
                <Card style={styles.choiceCard}>
                    <View style={styles.cardTopRow}>
                        <View
                            style={[
                                styles.iconBadge,
                                { backgroundColor: theme.accentSoft },
                            ]}
                        >
                            <Ionicons name="create-outline" size={26} color={theme.accent} />
                        </View>
                    </View>

                    <View style={styles.cardCopy}>
                        <Text style={[styles.cardTitle, { color: theme.text }]}>
                            Build Manually
                        </Text>
                        <Text style={[styles.cardDesc, { color: theme.textMuted }]}>
                            Start from a clean form and craft every question, option, and
                            course tag yourself.
                        </Text>
                    </View>

                    <View style={styles.pillsRow}>
                        <FeaturePill label="Full Control" theme={theme} />
                        <FeaturePill label="Up to 50 Qs" theme={theme} />
                        <FeaturePill label="2–4 Options" theme={theme} />
                    </View>

                    <View style={[styles.cardFooter, { borderTopColor: theme.border }]}>
                        <Text style={[styles.ctaText, { color: theme.text }]}>
                            Open Blank Editor
                        </Text>
                        <Ionicons name="arrow-forward" size={18} color={theme.text} />
                    </View>
                </Card>
            </PressableScale>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        gap: 16,
        paddingBottom: 32,
    },
    header: {
        gap: 6,
        marginBottom: 4,
    },
    kicker: {
        fontSize: 12,
        fontFamily: FONTS.extrabold,
        letterSpacing: 1.4,
    },
    title: {
        fontSize: 26,
        fontFamily: FONTS.extrabold,
        lineHeight: 33,
    },
    subtitle: {
        fontSize: 14.5,
        fontFamily: FONTS.regular,
        lineHeight: 21,
    },
    choiceCard: {
        gap: 14,
        padding: 18,
    },
    cardTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    iconBadge: {
        width: 52,
        height: 52,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    highlightPill: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
    },
    highlightText: {
        fontSize: 10.5,
        fontFamily: FONTS.extrabold,
        letterSpacing: 0.8,
    },
    cardCopy: {
        gap: 6,
    },
    cardTitle: {
        fontSize: 19,
        fontFamily: FONTS.bold,
    },
    cardDesc: {
        fontSize: 13.5,
        fontFamily: FONTS.regular,
        lineHeight: 20,
    },
    pillsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    featurePill: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
        borderWidth: 1,
    },
    featurePillText: {
        fontSize: 11.5,
        fontFamily: FONTS.semibold,
    },
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        paddingTop: 12,
        marginTop: 2,
    },
    ctaText: {
        fontSize: 14,
        fontFamily: FONTS.bold,
    },
});