import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { recordQuizAttempt } from '../../services/quizService';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizRunnerScreen({ navigation, route }) {
    const { quiz } = route.params;
    const { user } = useAuth();
    const { theme } = useTheme();

    const questions = quiz.questions || [];
    const totalQuestions = questions.length;

    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const allowExitRef = useRef(false);

    useEffect(() => {
        const unsubscribe = navigation.addListener('beforeRemove', (e) => {
            if (allowExitRef.current) return;
            e.preventDefault();

            Alert.alert(
                'Exit Quiz?',
                'Your current progress will be lost if you leave now.',
                [
                    { text: 'Stay', style: 'cancel' },
                    {
                        text: 'Exit Quiz',
                        style: 'destructive',
                        onPress: () => navigation.dispatch(e.data.action),
                    },
                ]
            );
        });

        return unsubscribe;
    }, [navigation]);

    const currentQuestion = questions[currentIndex];
    const selectedOptionIndex = selectedAnswers[currentIndex];
    const isFirst = currentIndex === 0;
    const isLast = currentIndex === totalQuestions - 1;
    const progressPercent =
        totalQuestions > 0 ? ((currentIndex + 1) / totalQuestions) * 100 : 0;

    function handleSelectOption(optionIndex) {
        setSelectedAnswers((prev) => ({
            ...prev,
            [currentIndex]: optionIndex,
        }));
    }

    async function handleSubmit() {
        setSubmitError('');

        let score = 0;
        questions.forEach((q, idx) => {
            if (selectedAnswers[idx] === q.correctIndex) {
                score += 1;
            }
        });

        const percentage = Math.round((score / totalQuestions) * 100);
        setSubmitting(true);

        try {
            await recordQuizAttempt({
                quizId: quiz.id,
                quizTitle: quiz.title,
                userId: user.uid,
                score,
                totalQuestions,
                percentage,
            });

            allowExitRef.current = true;
            navigation.replace('ResultRate', {
                quiz: {
                    ...quiz,
                    attemptCount: (quiz.attemptCount || 0) + 1,
                },
                score,
                totalQuestions,
                percentage,
                selectedAnswers,
            });
        } catch (error) {
            setSubmitError(getFirebaseErrorMessage(error));
            setSubmitting(false);
        }
    }

    if (!currentQuestion) {
        return (
            <View style={[styles.centerBox, { backgroundColor: theme.background }]}>
                <Text style={{ color: theme.textMuted }}>
                    This quiz has no questions.
                </Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View
                style={[
                    styles.progressHeader,
                    { backgroundColor: theme.surface, borderBottomColor: theme.border },
                ]}
            >
                <View style={styles.progressTextRow}>
                    <Text style={[styles.progressLabel, { color: theme.text }]}>
                        Question {currentIndex + 1} of {totalQuestions}
                    </Text>
                    <Text style={[styles.progressPercent, { color: theme.textMuted }]}>
                        {Math.round(progressPercent)}%
                    </Text>
                </View>
                <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
                    <View
                        style={[
                            styles.progressFill,
                            {
                                backgroundColor: theme.accent,
                                width: `${progressPercent}%`,
                            },
                        ]}
                    />
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Card style={styles.questionCard}>
                    <Text style={[styles.prompt, { color: theme.text }]}>
                        {currentQuestion.prompt}
                    </Text>
                </Card>

                <View style={styles.optionsList}>
                    {currentQuestion.options.map((optionText, idx) => {
                        const isSelected = selectedOptionIndex === idx;
                        return (
                            <TouchableOpacity
                                key={`${currentIndex}_${idx}`}
                                activeOpacity={0.75}
                                disabled={submitting}
                                onPress={() => handleSelectOption(idx)}
                                style={[
                                    styles.optionCard,
                                    {
                                        backgroundColor: isSelected ? theme.accent : theme.surface,
                                        borderColor: isSelected ? theme.accent : theme.border,
                                    },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.letterBadge,
                                        {
                                            backgroundColor: isSelected
                                                ? theme.accentText
                                                : theme.background,
                                        },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.letterText,
                                            { color: isSelected ? theme.accent : theme.text },
                                        ]}
                                    >
                                        {OPTION_LETTERS[idx] || idx + 1}
                                    </Text>
                                </View>

                                <Text
                                    style={[
                                        styles.optionText,
                                        { color: isSelected ? theme.accentText : theme.text },
                                    ]}
                                >
                                    {optionText}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {submitError ? (
                    <Text style={[styles.errorText, { color: theme.danger }]}>
                        {submitError}
                    </Text>
                ) : null}
            </ScrollView>

            <View
                style={[
                    styles.footer,
                    { backgroundColor: theme.surface, borderTopColor: theme.border },
                ]}
            >
                <Button
                    title="Previous"
                    variant="outline"
                    disabled={isFirst || submitting}
                    onPress={() => setCurrentIndex((prev) => prev - 1)}
                    style={styles.navBtn}
                />

                {isLast ? (
                    <Button
                        title="Submit Quiz"
                        loading={submitting}
                        disabled={selectedOptionIndex === undefined}
                        onPress={handleSubmit}
                        style={styles.navBtn}
                    />
                ) : (
                    <Button
                        title="Next"
                        disabled={selectedOptionIndex === undefined}
                        onPress={() => setCurrentIndex((prev) => prev + 1)}
                        style={styles.navBtn}
                    />
                )}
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
    },
    progressHeader: {
        padding: 16,
        borderBottomWidth: 1,
        gap: 8,
    },
    progressTextRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    progressLabel: {
        fontSize: 14,
        fontWeight: '700',
    },
    progressPercent: {
        fontSize: 13,
        fontWeight: '600',
    },
    progressTrack: {
        height: 8,
        borderRadius: 999,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 999,
    },
    content: {
        padding: 16,
        gap: 16,
    },
    questionCard: {
        paddingVertical: 20,
    },
    prompt: {
        fontSize: 18,
        fontWeight: '700',
        lineHeight: 26,
    },
    optionsList: {
        gap: 10,
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
        gap: 12,
    },
    letterBadge: {
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    letterText: {
        fontSize: 13,
        fontWeight: '700',
    },
    optionText: {
        flex: 1,
        fontSize: 15,
        lineHeight: 21,
    },
    errorText: {
        fontSize: 13,
        textAlign: 'center',
    },
    footer: {
        flexDirection: 'row',
        padding: 16,
        borderTopWidth: 1,
        gap: 12,
    },
    navBtn: {
        flex: 1,
    },
});