import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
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
import { fetchQuizById } from '../../services/quizService';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';

export default function QuizDetailScreen({ navigation, route }) {
    const { quizId, initialQuiz } = route.params;
    const { user } = useAuth();
    const { theme } = useTheme();

    const [quiz, setQuiz] = useState(initialQuiz || null);
    const [loading, setLoading] = useState(!initialQuiz);
    const [errorMessage, setErrorMessage] = useState('');

    useFocusEffect(
        useCallback(() => {
            let active = true;

            async function loadLatest() {
                try {
                    const fresh = await fetchQuizById(quizId);
                    if (active) {
                        if (fresh) {
                            setQuiz(fresh);
                        } else {
                            setErrorMessage('This quiz could not be found.');
                        }
                    }
                } catch (error) {
                    if (active && !quiz) {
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
            </View>
        );
    }

    if (errorMessage || !quiz) {
        return (
            <View style={[styles.centerBox, { backgroundColor: theme.background }]}>
                <Text style={{ color: theme.danger, textAlign: 'center' }}>
                    {errorMessage || 'Quiz not found.'}
                </Text>
                <Button title="Go Back" variant="outline" onPress={() => navigation.goBack()} />
            </View>
        );
    }

    const questionCount = quiz.questionCount || quiz.questions?.length || 0;
    const avg = Number(quiz.averageRating || 0);
    const isOwner = user?.uid === quiz.authorId;

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={styles.container}
        >
            <Card style={styles.card}>
                <Text style={[styles.metaTop, { color: theme.accent }]}>
                    {quiz.courseCode} • {quiz.major}
                </Text>

                <Text style={[styles.title, { color: theme.text }]}>{quiz.title}</Text>

                <Text style={[styles.author, { color: theme.textMuted }]}>
                    Created by {quiz.authorName || 'Unknown'}
                    {isOwner ? ' (You)' : ''}
                </Text>

                {quiz.description ? (
                    <Text style={[styles.description, { color: theme.text }]}>
                        {quiz.description}
                    </Text>
                ) : null}

                {Array.isArray(quiz.tags) && quiz.tags.length > 0 ? (
                    <View style={styles.tagsRow}>
                        {quiz.tags.map((tag) => (
                            <TagChip key={tag} label={`#${tag}`} compact />
                        ))}
                    </View>
                ) : null}
            </Card>

            <Card style={styles.statsCard}>
                <View style={styles.statBox}>
                    <Ionicons name="help-circle-outline" size={22} color={theme.accent} />
                    <Text style={[styles.statValue, { color: theme.text }]}>
                        {questionCount}
                    </Text>
                    <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                        Questions
                    </Text>
                </View>

                <View style={[styles.divider, { backgroundColor: theme.border }]} />

                <View style={styles.statBox}>
                    <Ionicons name="star" size={22} color={theme.warning} />
                    <Text style={[styles.statValue, { color: theme.text }]}>
                        {quiz.ratingCount > 0 ? avg.toFixed(1) : '—'}
                    </Text>
                    <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                        {quiz.ratingCount || 0} Ratings
                    </Text>
                </View>

                <View style={[styles.divider, { backgroundColor: theme.border }]} />

                <View style={styles.statBox}>
                    <Ionicons name="people-outline" size={22} color={theme.accent} />
                    <Text style={[styles.statValue, { color: theme.text }]}>
                        {quiz.attemptCount || 0}
                    </Text>
                    <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                        Attempts
                    </Text>
                </View>
            </Card>

            <Button
                title="Start Quiz"
                disabled={questionCount === 0}
                onPress={() => navigation.navigate('QuizRunner', { quiz })}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        gap: 16,
    },
    centerBox: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        gap: 12,
    },
    card: {
        gap: 10,
    },
    metaTop: {
        fontSize: 13,
        fontWeight: '700',
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
    },
    author: {
        fontSize: 13,
    },
    description: {
        fontSize: 15,
        lineHeight: 22,
        marginTop: 4,
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 4,
    },
    statsCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
    },
    statBox: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    statValue: {
        fontSize: 18,
        fontWeight: '700',
    },
    statLabel: {
        fontSize: 12,
    },
    divider: {
        width: 1,
        height: 44,
    },
});