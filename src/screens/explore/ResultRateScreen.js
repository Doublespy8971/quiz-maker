import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StarRating from '../../components/StarRating';
import {
    getUserRatingForQuiz,
    submitQuizRating,
} from '../../services/ratingService';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';

export default function ResultRateScreen({ navigation, route }) {
    const { quiz, score, totalQuestions, percentage, selectedAnswers } =
        route.params;
    const { user } = useAuth();
    const { theme } = useTheme();

    const isOwnQuiz = user?.uid === quiz.authorId;

    const [showReview, setShowReview] = useState(false);
    const [loadingRating, setLoadingRating] = useState(!isOwnQuiz);
    const [selectedStars, setSelectedStars] = useState(0);
    const [hasExistingRating, setHasExistingRating] = useState(false);
    const [savingRating, setSavingRating] = useState(false);
    const [ratingFeedback, setRatingFeedback] = useState(null);
    const [quizStats, setQuizStats] = useState({
        averageRating: Number(quiz.averageRating || 0),
        ratingCount: Number(quiz.ratingCount || 0),
    });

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
        setRatingFeedback(null);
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
            setRatingFeedback({
                type: 'success',
                text: updated.updatedExisting
                    ? `Rating updated to ${selectedStars}/5.`
                    : `Thanks for rating ${selectedStars}/5.`,
            });
        } catch (error) {
            setRatingFeedback({
                type: 'danger',
                text: getFirebaseErrorMessage(error),
            });
        } finally {
            setSavingRating(false);
        }
    }

    const scoreColor =
        percentage >= 70
            ? theme.success
            : percentage >= 40
                ? theme.warning
                : theme.danger;

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={styles.container}
        >
            <Card style={styles.scoreCard}>
                <Text style={[styles.quizTitle, { color: theme.textMuted }]}>
                    {quiz.title}
                </Text>
                <Text style={[styles.percentage, { color: scoreColor }]}>
                    {percentage}%
                </Text>
                <Text style={[styles.scoreText, { color: theme.text }]}>
                    You scored {score} out of {totalQuestions}
                </Text>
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

                        {ratingFeedback ? (
                            <Text
                                style={[
                                    styles.feedbackText,
                                    {
                                        color:
                                            ratingFeedback.type === 'success'
                                                ? theme.success
                                                : theme.danger,
                                    },
                                ]}
                            >
                                {ratingFeedback.text}
                            </Text>
                        ) : null}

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
                            <Card key={q.id || idx} style={styles.reviewCard}>
                                <Text style={[styles.reviewQ, { color: theme.text }]}>
                                    {idx + 1}. {q.prompt}
                                </Text>

                                <Text
                                    style={[
                                        styles.reviewLine,
                                        { color: isCorrect ? theme.success : theme.danger },
                                    ]}
                                >
                                    Your answer: {q.options[chosenIndex] ?? 'No answer'}{' '}
                                    {isCorrect ? '✓' : '✗'}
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
        gap: 6,
        paddingVertical: 22,
    },
    quizTitle: {
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    percentage: {
        fontSize: 48,
        fontWeight: '800',
    },
    scoreText: {
        fontSize: 17,
        fontWeight: '700',
    },
    savedNote: {
        fontSize: 12,
        marginTop: 4,
    },
    ratingCard: {
        gap: 10,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    mutedNote: {
        fontSize: 13,
        lineHeight: 19,
    },
    starsCenter: {
        alignItems: 'center',
        paddingVertical: 4,
    },
    avgLine: {
        fontSize: 13,
        textAlign: 'center',
    },
    feedbackText: {
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
    },
    reviewList: {
        gap: 10,
    },
    reviewCard: {
        gap: 6,
    },
    reviewQ: {
        fontSize: 15,
        fontWeight: '700',
    },
    reviewLine: {
        fontSize: 13,
        fontWeight: '600',
    },
    actions: {
        gap: 10,
        marginTop: 4,
    },
});