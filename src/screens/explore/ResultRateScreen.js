import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StarRating from '../../components/StarRating';
import ScoreRing from '../../components/ScoreRing';
import {
    getUserRatingForQuiz,
    submitQuizRating,
} from '../../services/ratingService';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { hapticSuccess } from '../../utils/haptics';
import { FONTS } from '../../utils/typography';

export default function ResultRateScreen({ navigation, route }) {
    const { quiz, score, totalQuestions, percentage, selectedAnswers } =
        route.params;
    const { user } = useAuth();
    const { theme } = useTheme();
    const { showToast } = useToast();

    const isOwnQuiz = user?.uid === quiz.authorId;

    const [showReview, setShowReview] = useState(false);
    const [loadingRating, setLoadingRating] = useState(!isOwnQuiz);
    const [selectedStars, setSelectedStars] = useState(0);
    const [hasExistingRating, setHasExistingRating] = useState(false);
    const [savingRating, setSavingRating] = useState(false);
    const [quizStats, setQuizStats] = useState({
        averageRating: Number(quiz.averageRating || 0),
        ratingCount: Number(quiz.ratingCount || 0),
    });

    useEffect(() => {
        hapticSuccess();
    }, []);

    useEffect(() => {
        if (isOwnQuiz) return;
        let active = true;

        async function loadExistingRating() {
            try {
                const existing = await getUserRatingForQuiz(quiz.id, user.uid);
                if (active && existing) {
                    setSelectedStars(existing.score);
                    setHasExistingRating(true);
                }
            } catch (error) {
                console.warn('[ResultRate] Could not load existing rating:', error);
            } finally {
                if (active) setLoadingRating(false);
            }
        }

        loadExistingRating();
        return () => {
            active = false;
        };
    }, [isOwnQuiz, quiz.id, user.uid]);

    async function handleSaveRating() {
        if (selectedStars < 1 || selectedStars > 5) return;
        setSavingRating(true);

        try {
            const updated = await submitQuizRating({
                quizId: quiz.id,
                userId: user.uid,
                score: selectedStars,
            });

            setHasExistingRating(true);
            setQuizStats({
                averageRating: updated.averageRating,
                ratingCount: updated.ratingCount,
            });

            showToast(
                updated.updatedExisting
                    ? `Rating updated to ${selectedStars}/5`
                    : `Thanks for rating ${selectedStars}/5`,
                'success'
            );
        } catch (error) {
            showToast(getFirebaseErrorMessage(error), 'error');
        } finally {
            setSavingRating(false);
        }
    }

    const verdictLabel =
        percentage >= 85
            ? 'Excellent work!'
            : percentage >= 70
                ? 'Great job!'
                : percentage >= 40
                    ? 'Solid effort'
                    : 'Keep practicing';

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
        >
            <Card style={styles.scoreCard}>
                <Text
                    style={[styles.quizTitle, { color: theme.textMuted }]}
                    numberOfLines={2}
                >
                    {quiz.title}
                </Text>

                <ScoreRing
                    percentage={percentage}
                    score={score}
                    totalQuestions={totalQuestions}
                />

                <View
                    style={[styles.verdictPill, { backgroundColor: theme.accentSoft }]}
                >
                    <Text style={[styles.verdictText, { color: theme.accent }]}>
                        {verdictLabel}
                    </Text>
                </View>

                <Text style={[styles.savedNote, { color: theme.textMuted }]}>
                    Attempt saved to your Profile history.
                </Text>
            </Card>

            <Card style={styles.ratingCard}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    Rate this quiz
                </Text>

                {isOwnQuiz ? (
                    <Text style={[styles.mutedNote, { color: theme.textMuted }]}>
                        You cannot rate your own quiz.
                    </Text>
                ) : loadingRating ? (
                    <ActivityIndicator size="small" color={theme.accent} />
                ) : (
                    <>
                        <Text style={[styles.mutedNote, { color: theme.textMuted }]}>
                            {hasExistingRating
                                ? 'You already rated this quiz. Tap a star to update your rating.'
                                : 'How helpful were these questions?'}
                        </Text>

                        <View style={styles.starsCenter}>
                            <StarRating
                                value={selectedStars}
                                onChange={setSelectedStars}
                                disabled={savingRating}
                            />
                        </View>

                        <Text style={[styles.avgLine, { color: theme.textMuted }]}>
                            Current average:{' '}
                            {quizStats.ratingCount > 0
                                ? `${quizStats.averageRating.toFixed(2)} ★ (${quizStats.ratingCount} ratings)`
                                : 'No ratings yet'}
                        </Text>

                        <Button
                            title={hasExistingRating ? 'Update Rating' : 'Submit Rating'}
                            disabled={selectedStars === 0}
                            loading={savingRating}
                            onPress={handleSaveRating}
                        />
                    </>
                )}
            </Card>

            <Button
                title={showReview ? 'Hide Answer Review' : 'Show Answer Review'}
                variant="outline"
                onPress={() => setShowReview((prev) => !prev)}
            />

            {showReview ? (
                <View style={styles.reviewList}>
                    {(quiz.questions || []).map((q, idx) => {
                        const chosenIndex = selectedAnswers[idx];
                        const isCorrect = chosenIndex === q.correctIndex;

                        return (
                            <Card
                                key={q.id || idx}
                                style={[
                                    styles.reviewCard,
                                    {
                                        borderLeftWidth: 4,
                                        borderLeftColor: isCorrect ? theme.success : theme.danger,
                                    },
                                ]}
                            >
                                <View style={styles.reviewTop}>
                                    <Text style={[styles.reviewQ, { color: theme.text }]}>
                                        {idx + 1}. {q.prompt}
                                    </Text>
                                    <Ionicons
                                        name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                                        size={20}
                                        color={isCorrect ? theme.success : theme.danger}
                                    />
                                </View>

                                <Text
                                    style={[
                                        styles.reviewLine,
                                        { color: isCorrect ? theme.success : theme.danger },
                                    ]}
                                >
                                    Your answer: {q.options[chosenIndex] ?? 'No answer'}
                                </Text>

                                {!isCorrect ? (
                                    <Text style={[styles.reviewLine, { color: theme.success }]}>
                                        Correct answer: {q.options[q.correctIndex]}
                                    </Text>
                                ) : null}
                            </Card>
                        );
                    })}
                </View>
            ) : null}

            <View style={styles.actions}>
                <Button
                    title="Retake Quiz"
                    variant="outline"
                    onPress={() => navigation.replace('QuizRunner', { quiz })}
                />
                <Button
                    title="Back to Explore"
                    onPress={() => navigation.popToTop()}
                />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        gap: 16,
        paddingBottom: 32,
    },
    scoreCard: {
        alignItems: 'center',
        gap: 12,
        paddingVertical: 22,
    },
    quizTitle: {
        fontSize: 14,
        fontFamily: FONTS.semibold,
        textAlign: 'center',
        paddingHorizontal: 8,
    },
    verdictPill: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 999,
    },
    verdictText: {
        fontSize: 13.5,
        fontFamily: FONTS.bold,
    },
    savedNote: {
        fontSize: 12,
        fontFamily: FONTS.regular,
    },
    ratingCard: {
        gap: 10,
    },
    sectionTitle: {
        fontSize: 17,
        fontFamily: FONTS.bold,
    },
    mutedNote: {
        fontSize: 13,
        fontFamily: FONTS.regular,
        lineHeight: 19,
    },
    starsCenter: {
        alignItems: 'center',
        paddingVertical: 4,
    },
    avgLine: {
        fontSize: 13,
        fontFamily: FONTS.medium,
        textAlign: 'center',
        fontVariant: ['tabular-nums'],
    },
    reviewList: {
        gap: 10,
    },
    reviewCard: {
        gap: 6,
    },
    reviewTop: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 10,
    },
    reviewQ: {
        flex: 1,
        fontSize: 14.5,
        fontFamily: FONTS.bold,
        lineHeight: 21,
    },
    reviewLine: {
        fontSize: 13,
        fontFamily: FONTS.semibold,
    },
    actions: {
        gap: 10,
        marginTop: 4,
    },
});