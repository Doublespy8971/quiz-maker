import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Card from './Card';
import TagChip from './TagChip';
import PressableScale from './PressableScale';
import { hapticLight } from '../utils/haptics';
import { FONTS } from '../utils/typography';

export default function QuizCard({ quiz, onPress }) {
    const { theme } = useTheme();
    const avg = Number(quiz.averageRating || 0);
    const ratingLabel =
        quiz.ratingCount > 0 ? `${avg.toFixed(1)} (${quiz.ratingCount})` : 'New';

    return (
        <PressableScale
            activeScale={0.98}
            onPress={() => {
                hapticLight();
                if (onPress) onPress();
            }}
        >
            <Card style={styles.card}>
                <View style={styles.topRow}>
                    <View
                        style={[
                            styles.coursePill,
                            { backgroundColor: theme.accentSoft },
                        ]}
                    >
                        <Text
                            style={[styles.courseBadge, { color: theme.accent }]}
                            numberOfLines={1}
                        >
                            {quiz.courseCode} • {quiz.major}
                        </Text>
                    </View>

                    {quiz.isAiAssisted ? (
                        <View
                            style={[
                                styles.aiPill,
                                { borderColor: theme.border, backgroundColor: theme.background },
                            ]}
                        >
                            <Ionicons
                                name="sparkles-outline"
                                size={11}
                                color={theme.textMuted}
                            />
                            <Text style={[styles.aiTag, { color: theme.textMuted }]}>AI</Text>
                        </View>
                    ) : null}
                </View>

                <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
                    {quiz.title}
                </Text>

                {quiz.description ? (
                    <Text
                        style={[styles.description, { color: theme.textMuted }]}
                        numberOfLines={2}
                    >
                        {quiz.description}
                    </Text>
                ) : null}

                {Array.isArray(quiz.tags) && quiz.tags.length > 0 ? (
                    <View style={styles.tagsRow}>
                        {quiz.tags.slice(0, 4).map((tag) => (
                            <TagChip key={tag} label={`#${tag}`} compact />
                        ))}
                    </View>
                ) : null}

                <View style={[styles.footer, { borderTopColor: theme.border }]}>
                    <Text
                        style={[styles.author, { color: theme.textMuted }]}
                        numberOfLines={1}
                    >
                        By {quiz.authorName || 'Unknown'}
                    </Text>

                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Ionicons
                                name="help-circle-outline"
                                size={14}
                                color={theme.textMuted}
                            />
                            <Text style={[styles.statText, { color: theme.textMuted }]}>
                                {quiz.questionCount || quiz.questions?.length || 0} Qs
                            </Text>
                        </View>

                        <View style={styles.statItem}>
                            <Ionicons name="star" size={14} color={theme.warning} />
                            <Text style={[styles.statText, { color: theme.textMuted }]}>
                                {ratingLabel}
                            </Text>
                        </View>

                        <View style={styles.statItem}>
                            <Ionicons
                                name="people-outline"
                                size={14}
                                color={theme.textMuted}
                            />
                            <Text style={[styles.statText, { color: theme.textMuted }]}>
                                {quiz.attemptCount || 0}
                            </Text>
                        </View>
                    </View>
                </View>
            </Card>
        </PressableScale>
    );
}

const styles = StyleSheet.create({
    card: {
        gap: 9,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8,
    },
    coursePill: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        flexShrink: 1,
    },
    courseBadge: {
        fontSize: 11.5,
        fontFamily: FONTS.bold,
    },
    aiPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 999,
        borderWidth: 1,
    },
    aiTag: {
        fontSize: 10.5,
        fontFamily: FONTS.semibold,
    },
    title: {
        fontSize: 17,
        fontFamily: FONTS.bold,
        lineHeight: 23,
    },
    description: {
        fontSize: 13,
        fontFamily: FONTS.regular,
        lineHeight: 19,
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 1,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        paddingTop: 10,
        marginTop: 4,
        gap: 8,
    },
    author: {
        fontSize: 12,
        fontFamily: FONTS.medium,
        flex: 1,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    statText: {
        fontSize: 12,
        fontFamily: FONTS.semibold,
        fontVariant: ['tabular-nums'],
    },
});