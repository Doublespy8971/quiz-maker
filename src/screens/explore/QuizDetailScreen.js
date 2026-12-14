import React, { useCallback, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Card from '../../components/Card';
import Button from '../../components/Button';
import TagChip from '../../components/TagChip';
import EmptyState from '../../components/EmptyState';
import { fetchQuizById } from '../../services/quizService';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { FONTS } from '../../utils/typography';

export default function QuizDetailScreen({ navigation, route }) {
    const { quizId, initialQuiz } = route.params;
    const { user } = useAuth();
    const { theme } = useTheme();

    const [quiz, setQuiz] = useState(initialQuiz || null);
    const [loading, setLoading] = useState(!initialQuiz);
    const [errorMessage, setErrorMessage] = useState('');
    const hasLoadedRef = useRef(Boolean(initialQuiz));

    useFocusEffect(
        useCallback(() => {
            let active = true;

            async function loadLatest() {
                try {
                    const fresh = await fetchQuizById(quizId);
                    if (!active) return;

                    if (fresh) {
                        setQuiz(fresh);
                        hasLoadedRef.current = true;
                        setErrorMessage('');
                    } else {
                        setErrorMessage('This quiz could not be found or was deleted.');
                    }
                } catch (error) {
                    if (active && !hasLoadedRef.current) {
                        setErrorMessage(getFirebaseErrorMessage(error));
                    }
                } finally {
                    if (active) setLoading(false);
                }
            }

            loadLatest();
            return () => {
                active = false;
            };
        }, [quizId])
    );

    if (loading) {
        return (
            <View style={[styles.centerBox, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.accent} />
                <Text style={[styles.loadingText, { color: theme.textMuted }]}>
                    Loading quiz details...
                </Text>
            </View>
        );
    }

    if (errorMessage || !quiz) {
        return (
            <View style={[styles.centerBox, { backgroundColor: theme.background }]}>
                <EmptyState
                    icon="document-text-outline"
                    title="Quiz unavailable"
                    subtitle={errorMessage || 'This quiz could not be loaded.'}
                    actionLabel="Go Back"
                    onAction={() => navigation.goBack()}
                />
            </View>
        );
    }

    const questionCount = quiz.questionCount || quiz.questions?.length || 0;
    const avg = Number(quiz.averageRating || 0);
    const ratingCount = Number(quiz.ratingCount || 0);
    const attemptCount = Number(quiz.attemptCount || 0);
    const isOwner = user?.uid === quiz.authorId;
    const authorName = quiz.authorName || 'Unknown';
    const authorInitial = authorName.trim().charAt(0).toUpperCase() || '?';

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero Header */}
                <View
                    style={[
                        styles.hero,
                        {
                            backgroundColor: theme.surface,
                            borderBottomColor: theme.border,
                        },
                    ]}
                >
                    <View style={styles.badgeRow}>
                        <View
                            style={[
                                styles.coursePill,
                                { backgroundColor: theme.accentSoft },
                            ]}
                        >
                            <Text
                                style={[styles.courseText, { color: theme.accent }]}
                                numberOfLines={1}
                            >
                                {quiz.courseCode} • {quiz.major}
                            </Text>
                        </View>

                        {quiz.isAiAssisted ? (
                            <View
                                style={[
                                    styles.aiPill,
                                    {
                                        backgroundColor: theme.background,
                                        borderColor: theme.border,
                                    },
                                ]}
                            >
                                <Ionicons
                                    name="sparkles-outline"
                                    size={12}
                                    color={theme.accent}
                                />
                                <Text style={[styles.aiText, { color: theme.textMuted }]}>
                                    AI-Assisted
                                </Text>
                            </View>
                        ) : null}
                    </View>

                    <Text style={[styles.title, { color: theme.text }]}>
                        {quiz.title}
                    </Text>

                    <View style={styles.authorRow}>
                        <View
                            style={[
                                styles.authorAvatar,
                                { backgroundColor: theme.accentSoft },
                            ]}
                        >
                            <Text style={[styles.authorInitial, { color: theme.accent }]}>
                                {authorInitial}
                            </Text>
                        </View>

                        <View style={styles.authorMeta}>
                            <Text style={[styles.authorLabel, { color: theme.textMuted }]}>
                                Created by
                            </Text>
                            <Text
                                style={[styles.authorName, { color: theme.text }]}
                                numberOfLines={1}
                            >
                                {authorName}
                            </Text>
                        </View>

                        {isOwner ? (
                            <View
                                style={[
                                    styles.ownerBadge,
                                    {
                                        backgroundColor: theme.background,
                                        borderColor: theme.border,
                                    },
                                ]}
                            >
                                <Text style={[styles.ownerText, { color: theme.accent }]}>
                                    Your Quiz
                                </Text>
                            </View>
                        ) : null}
                    </View>
                </View>

                <View style={styles.body}>
                    {/* 3 Stat Tiles */}
                    <View style={styles.statsGrid}>
                        <Card style={styles.statTile}>
                            <View
                                style={[
                                    styles.statIconWrap,
                                    { backgroundColor: theme.accentSoft },
                                ]}
                            >
                                <Ionicons
                                    name="help-circle-outline"
                                    size={19}
                                    color={theme.accent}
                                />
                            </View>
                            <Text style={[styles.statValue, { color: theme.text }]}>
                                {questionCount}
                            </Text>
                            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                                Questions
                            </Text>
                        </Card>

                        <Card style={styles.statTile}>
                            <View
                                style={[
                                    styles.statIconWrap,
                                    { backgroundColor: theme.accentSoft },
                                ]}
                            >
                                <Ionicons name="star" size={18} color={theme.warning} />
                            </View>
                            <Text style={[styles.statValue, { color: theme.text }]}>
                                {ratingCount > 0 ? avg.toFixed(1) : 'New'}
                            </Text>
                            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                                {ratingCount > 0
                                    ? `${ratingCount} ${ratingCount === 1 ? 'Rating' : 'Ratings'}`
                                    : 'Unrated'}
                            </Text>
                        </Card>

                        <Card style={styles.statTile}>
                            <View
                                style={[
                                    styles.statIconWrap,
                                    { backgroundColor: theme.accentSoft },
                                ]}
                            >
                                <Ionicons
                                    name="people-outline"
                                    size={19}
                                    color={theme.accent}
                                />
                            </View>
                            <Text style={[styles.statValue, { color: theme.text }]}>
                                {attemptCount}
                            </Text>
                            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                                {attemptCount === 1 ? 'Attempt' : 'Attempts'}
                            </Text>
                        </Card>
                    </View>

                    {/* Description */}
                    {quiz.description ? (
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                About this quiz
                            </Text>
                            <Text style={[styles.description, { color: theme.textMuted }]}>
                                {quiz.description}
                            </Text>
                        </View>
                    ) : null}

                    {/* Tags */}
                    {Array.isArray(quiz.tags) && quiz.tags.length > 0 ? (
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: theme.text }]}>
                                Topics
                            </Text>
                            <View style={styles.tagsRow}>
                                {quiz.tags.map((tag) => (
                                    <TagChip key={tag} label={`#${tag}`} />
                                ))}
                            </View>
                        </View>
                    ) : null}

                    {/* Format Note */}
                    <Card style={styles.infoCard}>
                        <View style={styles.infoRow}>
                            <Ionicons
                                name="checkmark-done-outline"
                                size={18}
                                color={theme.accent}
                            />
                            <Text style={[styles.infoText, { color: theme.textMuted }]}>
                                Multiple-choice format with instant score breakdown and answer
                                review.
                            </Text>
                        </View>
                    </Card>
                </View>
            </ScrollView>

            {/* Pinned Bottom Action Bar */}
            <View
                style={[
                    styles.bottomBar,
                    {
                        backgroundColor: theme.surface,
                        borderTopColor: theme.border,
                    },
                    !theme.isDark && styles.bottomBarShadow,
                ]}
            >
                <View style={styles.bottomMeta}>
                    <Text style={[styles.bottomCount, { color: theme.text }]}>
                        {questionCount} {questionCount === 1 ? 'Question' : 'Questions'}
                    </Text>
                    <Text style={[styles.bottomHint, { color: theme.textMuted }]}>
                        Untimed • Private history
                    </Text>
                </View>

                <Button
                    title="Start Quiz"
                    disabled={questionCount === 0}
                    onPress={() => navigation.navigate('QuizRunner', { quiz })}
                    style={styles.startBtn}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    centerBox: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        gap: 12,
    },
    loadingText: {
        fontSize: 14,
        fontFamily: FONTS.medium,
    },
    scrollContent: {
        paddingBottom: 28,
    },
    hero: {
        paddingHorizontal: 20,
        paddingTop: 18,
        paddingBottom: 22,
        borderBottomWidth: 1,
        gap: 14,
    },
    badgeRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 8,
    },
    coursePill: {
        paddingHorizontal: 11,
        paddingVertical: 5,
        borderRadius: 999,
        flexShrink: 1,
    },
    courseText: {
        fontSize: 12,
        fontFamily: FONTS.bold,
    },
    aiPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 999,
        borderWidth: 1,
    },
    aiText: {
        fontSize: 11.5,
        fontFamily: FONTS.semibold,
    },
    title: {
        fontSize: 25,
        fontFamily: FONTS.extrabold,
        lineHeight: 33,
    },
    authorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 2,
    },
    authorAvatar: {
        width: 38,
        height: 38,
        borderRadius: 19,
        alignItems: 'center',
        justifyContent: 'center',
    },
    authorInitial: {
        fontSize: 15,
        fontFamily: FONTS.extrabold,
    },
    authorMeta: {
        flex: 1,
        gap: 1,
    },
    authorLabel: {
        fontSize: 11.5,
        fontFamily: FONTS.regular,
    },
    authorName: {
        fontSize: 14.5,
        fontFamily: FONTS.bold,
    },
    ownerBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        borderWidth: 1,
    },
    ownerText: {
        fontSize: 11.5,
        fontFamily: FONTS.bold,
    },
    body: {
        paddingHorizontal: 16,
        paddingTop: 18,
        gap: 20,
    },
    statsGrid: {
        flexDirection: 'row',
        gap: 10,
    },
    statTile: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 8,
        gap: 6,
    },
    statIconWrap: {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 2,
    },
    statValue: {
        fontSize: 18,
        fontFamily: FONTS.extrabold,
        fontVariant: ['tabular-nums'],
    },
    statLabel: {
        fontSize: 11.5,
        fontFamily: FONTS.medium,
    },
    section: {
        gap: 8,
        paddingHorizontal: 4,
    },
    sectionTitle: {
        fontSize: 15.5,
        fontFamily: FONTS.bold,
    },
    description: {
        fontSize: 14.5,
        fontFamily: FONTS.regular,
        lineHeight: 22,
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    infoCard: {
        paddingVertical: 14,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        fontFamily: FONTS.medium,
        lineHeight: 19,
    },
    bottomBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 14,
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderTopWidth: 1,
    },
    bottomBarShadow: Platform.select({
        ios: {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: -3 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
        },
        android: {
            elevation: 6,
        },
        default: {},
    }),
    bottomMeta: {
        flex: 1,
        gap: 2,
    },
    bottomCount: {
        fontSize: 15,
        fontFamily: FONTS.bold,
        fontVariant: ['tabular-nums'],
    },
    bottomHint: {
        fontSize: 12,
        fontFamily: FONTS.regular,
    },
    startBtn: {
        minWidth: 148,
    },
});