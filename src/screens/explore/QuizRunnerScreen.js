import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Pressable,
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
import PressableScale from '../../components/PressableScale';
import ConfirmModal from '../../components/ConfirmModal';
import { recordQuizAttempt } from '../../services/quizService';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { hapticSelection } from '../../utils/haptics';
import { FONTS } from '../../utils/typography';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizRunnerScreen({ navigation, route }) {
    const { quiz } = route.params;
    const { user } = useAuth();
    const { theme } = useTheme();
    const { showToast } = useToast();

    const questions = quiz.questions || [];
    const totalQuestions = questions.length;

    const [currentIndex, setCurrentIndex] = useState(0);
    const [maxReached, setMaxReached] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [trackWidth, setTrackWidth] = useState(0);
    const [exitModalVisible, setExitModalVisible] = useState(false);

    const allowExitRef = useRef(false);
    const submittingRef = useRef(false);
    const pendingExitActionRef = useRef(null);
    const hasMountedRef = useRef(false);
    const slideDirRef = useRef(1);
    const dotScrollRef = useRef(null);

    const progressAnim = useRef(
        new Animated.Value(totalQuestions > 0 ? 1 / totalQuestions : 0)
    ).current;
    const slideX = useRef(new Animated.Value(0)).current;
    const cardOpacity = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        const unsubscribe = navigation.addListener('beforeRemove', (e) => {
            if (allowExitRef.current) return;
            e.preventDefault();
            if (submittingRef.current) return;

            pendingExitActionRef.current = e.data.action;
            setExitModalVisible(true);
        });

        return unsubscribe;
    }, [navigation]);

    useEffect(() => {
        const targetProgress =
            totalQuestions > 0 ? (currentIndex + 1) / totalQuestions : 0;

        Animated.spring(progressAnim, {
            toValue: targetProgress,
            useNativeDriver: true,
            speed: 18,
            bounciness: 2,
        }).start();

        if (dotScrollRef.current && totalQuestions > 6) {
            const targetX = Math.max(0, currentIndex * 18 - 110);
            dotScrollRef.current.scrollTo({ x: targetX, animated: true });
        }

        if (!hasMountedRef.current) {
            hasMountedRef.current = true;
            return;
        }

        slideX.setValue(slideDirRef.current * 28);
        cardOpacity.setValue(0.25);

        Animated.parallel([
            Animated.spring(slideX, {
                toValue: 0,
                useNativeDriver: true,
                speed: 24,
                bounciness: 3,
            }),
            Animated.timing(cardOpacity, {
                toValue: 1,
                duration: 180,
                useNativeDriver: true,
            }),
        ]).start();
    }, [cardOpacity, currentIndex, progressAnim, slideX, totalQuestions]);

    const currentQuestion = questions[currentIndex];
    const selectedOptionIndex = selectedAnswers[currentIndex];
    const isFirst = currentIndex === 0;
    const isLast = currentIndex === totalQuestions - 1;
    const progressPercent =
        totalQuestions > 0
            ? Math.round(((currentIndex + 1) / totalQuestions) * 100)
            : 0;

    const progressTranslateX = progressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-trackWidth, 0],
    });

    function handleSelectOption(optionIndex) {
        hapticSelection();
        setSelectedAnswers((prev) => ({
            ...prev,
            [currentIndex]: optionIndex,
        }));
    }

    function handlePrevious() {
        if (isFirst || submitting) return;
        slideDirRef.current = -1;
        setCurrentIndex((prev) => prev - 1);
    }

    function handleNext() {
        if (isLast || selectedOptionIndex === undefined || submitting) return;
        const nextIdx = currentIndex + 1;
        slideDirRef.current = 1;
        setMaxReached((prev) => Math.max(prev, nextIdx));
        setCurrentIndex(nextIdx);
    }

    function handleJumpToQuestion(targetIndex) {
        if (submitting || targetIndex === currentIndex) return;

        const canJump =
            targetIndex <= maxReached ||
            selectedAnswers[targetIndex] !== undefined ||
            (targetIndex === currentIndex + 1 && selectedOptionIndex !== undefined);

        if (!canJump) return;

        hapticSelection();
        slideDirRef.current = targetIndex > currentIndex ? 1 : -1;
        setMaxReached((prev) => Math.max(prev, targetIndex));
        setCurrentIndex(targetIndex);
    }

    function handleCancelExit() {
        setExitModalVisible(false);
        pendingExitActionRef.current = null;
    }

    function handleConfirmExit() {
        allowExitRef.current = true;
        setExitModalVisible(false);
        if (pendingExitActionRef.current) {
            navigation.dispatch(pendingExitActionRef.current);
        }
    }

    async function handleSubmit() {
        let score = 0;
        questions.forEach((q, idx) => {
            if (selectedAnswers[idx] === q.correctIndex) {
                score += 1;
            }
        });

        const percentage = Math.round((score / totalQuestions) * 100);
        submittingRef.current = true;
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
            submittingRef.current = false;
            setSubmitting(false);
            showToast(getFirebaseErrorMessage(error), 'error');
        }
    }

    if (!currentQuestion) {
        return (
            <View style={[styles.centerBox, { backgroundColor: theme.background }]}>
                <Text style={[styles.emptyText, { color: theme.textMuted }]}>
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
                    <View
                        style={[
                            styles.percentPill,
                            { backgroundColor: theme.accentSoft },
                        ]}
                    >
                        <Text style={[styles.progressPercent, { color: theme.accent }]}>
                            {progressPercent}%
                        </Text>
                    </View>
                </View>

                <View
                    onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
                    style={[
                        styles.progressTrack,
                        {
                            backgroundColor: theme.background,
                            borderColor: theme.border,
                        },
                    ]}
                >
                    {trackWidth > 0 ? (
                        <Animated.View
                            style={[
                                styles.progressFill,
                                {
                                    width: trackWidth,
                                    backgroundColor: theme.accent,
                                    transform: [{ translateX: progressTranslateX }],
                                },
                            ]}
                        />
                    ) : null}
                </View>

                <ScrollView
                    ref={dotScrollRef}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.dotsRow}
                >
                    {questions.map((q, idx) => {
                        const isCurrent = idx === currentIndex;
                        const isAnswered = selectedAnswers[idx] !== undefined;
                        const isReachable =
                            idx <= maxReached ||
                            isAnswered ||
                            (idx === currentIndex + 1 && selectedOptionIndex !== undefined);

                        const dotColor = isCurrent
                            ? theme.accent
                            : isAnswered
                                ? theme.success
                                : theme.border;

                        return (
                            <Pressable
                                key={q.id || idx}
                                disabled={!isReachable || submitting}
                                onPress={() => handleJumpToQuestion(idx)}
                                hitSlop={6}
                                accessibilityLabel={`Question ${idx + 1}${isCurrent ? ', current' : isAnswered ? ', answered' : ''
                                    }`}
                                style={styles.dotHitArea}
                            >
                                <View
                                    style={[
                                        styles.dot,
                                        isCurrent && styles.dotActive,
                                        {
                                            backgroundColor: dotColor,
                                            opacity: isReachable ? 1 : 0.45,
                                        },
                                    ]}
                                />
                            </Pressable>
                        );
                    })}
                </ScrollView>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <Animated.View
                    style={[
                        styles.animatedStage,
                        {
                            opacity: cardOpacity,
                            transform: [{ translateX: slideX }],
                        },
                    ]}
                >
                    <Card style={styles.questionCard}>
                        <Text style={[styles.questionTag, { color: theme.accent }]}>
                            Q{currentIndex + 1}
                        </Text>
                        <Text style={[styles.prompt, { color: theme.text }]}>
                            {currentQuestion.prompt}
                        </Text>
                    </Card>

                    <View style={styles.optionsList}>
                        {currentQuestion.options.map((optionText, idx) => {
                            const isSelected = selectedOptionIndex === idx;
                            return (
                                <PressableScale
                                    key={`${currentIndex}_${idx}`}
                                    activeScale={0.97}
                                    disabled={submitting}
                                    onPress={() => handleSelectOption(idx)}
                                    contentStyle={[
                                        styles.optionCard,
                                        {
                                            backgroundColor: isSelected
                                                ? theme.accent
                                                : theme.surface,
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
                                                    : theme.accentSoft,
                                            },
                                        ]}
                                    >
                                        <Text style={[styles.letterText, { color: theme.accent }]}>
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

                                    {isSelected ? (
                                        <Ionicons
                                            name="checkmark-circle"
                                            size={20}
                                            color={theme.accentText}
                                        />
                                    ) : null}
                                </PressableScale>
                            );
                        })}
                    </View>
                </Animated.View>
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
                    onPress={handlePrevious}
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
                        onPress={handleNext}
                        style={styles.navBtn}
                    />
                )}
            </View>

            <ConfirmModal
                visible={exitModalVisible}
                title="Exit Quiz?"
                message="Your current answers will be lost if you leave before submitting."
                confirmLabel="Exit Quiz"
                cancelLabel="Stay"
                variant="danger"
                icon="exit-outline"
                onCancel={handleCancelExit}
                onConfirm={handleConfirmExit}
            />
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
    emptyText: {
        fontSize: 15,
        fontFamily: FONTS.medium,
    },
    progressHeader: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 10,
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
        fontFamily: FONTS.bold,
        fontVariant: ['tabular-nums'],
    },
    percentPill: {
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 999,
    },
    progressPercent: {
        fontSize: 12,
        fontFamily: FONTS.bold,
        fontVariant: ['tabular-nums'],
    },
    progressTrack: {
        height: 6,
        borderRadius: 999,
        borderWidth: 1,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 999,
    },
    dotsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 2,
    },
    dotHitArea: {
        paddingVertical: 4,
        paddingHorizontal: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    dotActive: {
        width: 22,
        borderRadius: 4,
    },
    content: {
        padding: 16,
        paddingBottom: 28,
    },
    animatedStage: {
        gap: 16,
    },
    questionCard: {
        paddingVertical: 20,
        gap: 8,
    },
    questionTag: {
        fontSize: 12,
        fontFamily: FONTS.bold,
        letterSpacing: 0.5,
    },
    prompt: {
        fontSize: 18,
        fontFamily: FONTS.bold,
        lineHeight: 26,
    },
    optionsList: {
        gap: 10,
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 14,
        padding: 14,
        gap: 12,
    },
    letterBadge: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    letterText: {
        fontSize: 13,
        fontFamily: FONTS.bold,
    },
    optionText: {
        flex: 1,
        fontSize: 15,
        fontFamily: FONTS.medium,
        lineHeight: 21,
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