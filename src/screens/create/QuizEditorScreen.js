import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import TagChip from '../../components/TagChip';
import { createQuiz, updateQuiz } from '../../services/quizService';
import { regenerateSingleQuestion } from '../../services/aiService';
import { PRESET_MAJORS } from '../../utils/constants';
import { normalizeTagsList } from '../../utils/tags';
import { validateQuizForm } from '../../utils/validators';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { hapticSelection } from '../../utils/haptics';
import { FONTS } from '../../utils/typography';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function makeEmptyQuestion() {
    return {
        id: `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        prompt: '',
        options: ['', '', '', ''],
        correctIndex: 0,
    };
}

const QuestionCard = React.memo(function QuestionCard({
    question,
    qIndex,
    canRemoveQuestion,
    error,
    isRegenerating,
    busy,
    theme,
    onPromptChange,
    onSelectCorrect,
    onOptionChange,
    onAddOption,
    onRemoveOption,
    onRemoveQuestion,
    onRegenerateQuestion,
}) {
    return (
        <Card style={styles.questionCard}>
            <View style={styles.questionTopRow}>
                <Text style={[styles.questionTitle, { color: theme.text }]}>
                    Question {qIndex + 1}
                </Text>

                <View style={styles.questionHeaderActions}>
                    <TouchableOpacity
                        disabled={busy}
                        onPress={() => onRegenerateQuestion(qIndex)}
                        style={styles.iconActionBtn}
                        accessibilityLabel={`Regenerate Question ${qIndex + 1} with AI`}
                    >
                        {isRegenerating ? (
                            <ActivityIndicator size="small" color={theme.accent} />
                        ) : (
                            <Ionicons
                                name="sparkles-outline"
                                size={20}
                                color={theme.accent}
                            />
                        )}
                    </TouchableOpacity>

                    {canRemoveQuestion ? (
                        <TouchableOpacity
                            disabled={busy}
                            onPress={() => onRemoveQuestion(qIndex)}
                            style={styles.iconActionBtn}
                            accessibilityLabel={`Remove Question ${qIndex + 1}`}
                        >
                            <Ionicons
                                name="trash-outline"
                                size={20}
                                color={theme.danger}
                            />
                        </TouchableOpacity>
                    ) : null}
                </View>
            </View>

            <Input
                value={question.prompt}
                onChangeText={(text) => onPromptChange(qIndex, text)}
                placeholder="Write your question here..."
                multiline
                inputStyle={styles.promptMultiline}
                editable={!busy}
            />

            <Text style={[styles.hint, { color: theme.textMuted }]}>
                Tap a letter circle to mark the 1 correct answer:
            </Text>

            {question.options.map((optText, optIndex) => {
                const isCorrect = question.correctIndex === optIndex;
                return (
                    <View key={`${question.id}_opt_${optIndex}`} style={styles.optionRow}>
                        <TouchableOpacity
                            disabled={busy}
                            onPress={() => onSelectCorrect(qIndex, optIndex)}
                            style={[
                                styles.correctToggle,
                                {
                                    backgroundColor: isCorrect
                                        ? theme.success
                                        : theme.background,
                                    borderColor: isCorrect ? theme.success : theme.border,
                                },
                            ]}
                            accessibilityLabel={`Mark option ${OPTION_LETTERS[optIndex]} as correct`}
                        >
                            <Text
                                style={[
                                    styles.letterLabel,
                                    {
                                        color: isCorrect
                                            ? theme.isDark
                                                ? theme.background
                                                : '#FFFFFF'
                                            : theme.text,
                                    },
                                ]}
                            >
                                {OPTION_LETTERS[optIndex]}
                            </Text>
                        </TouchableOpacity>

                        <View style={styles.optionInputWrap}>
                            <Input
                                value={optText}
                                onChangeText={(text) => onOptionChange(qIndex, optIndex, text)}
                                placeholder={`Option ${OPTION_LETTERS[optIndex]}`}
                                multiline
                                inputStyle={styles.optionMultiline}
                                editable={!busy}
                            />
                        </View>

                        {question.options.length > 2 ? (
                            <TouchableOpacity
                                disabled={busy}
                                onPress={() => onRemoveOption(qIndex, optIndex)}
                                style={styles.removeOptBtn}
                            >
                                <Ionicons
                                    name="close-circle-outline"
                                    size={20}
                                    color={theme.textMuted}
                                />
                            </TouchableOpacity>
                        ) : null}
                    </View>
                );
            })}

            {question.options.length < 4 ? (
                <TouchableOpacity
                    disabled={busy}
                    onPress={() => onAddOption(qIndex)}
                    style={styles.addOptBtn}
                >
                    <Text style={[styles.addOptText, { color: theme.accent }]}>
                        + Add Option
                    </Text>
                </TouchableOpacity>
            ) : null}

            {error ? (
                <Text style={[styles.errorNote, { color: theme.danger }]}>{error}</Text>
            ) : null}
        </Card>
    );
});

export default function QuizEditorScreen({ navigation, route }) {
    const params = route.params || {};
    const existingQuiz = params.existingQuiz || null;
    const draft = params.draft || null;
    const sessionKey = params.sessionKey || existingQuiz?.id || 'default';
    const isEditing = Boolean(existingQuiz?.id);

    const { user, userProfile, refreshUserProfile } = useAuth();
    const { theme } = useTheme();
    const { showToast } = useToast();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [major, setMajor] = useState('Computer Science');
    const [courseCode, setCourseCode] = useState('');
    const [tagsInput, setTagsInput] = useState('');
    const [questions, setQuestions] = useState([makeEmptyQuestion()]);
    const [isAiAssisted, setIsAiAssisted] = useState(false);

    const [errors, setErrors] = useState({});
    const [questionErrors, setQuestionErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [regeneratingIndex, setRegeneratingIndex] = useState(null);

    const formRef = useRef({});
    formRef.current = {
        title,
        major,
        courseCode,
        questions,
        saving,
        regeneratingIndex,
    };

    useEffect(() => {
        const source = existingQuiz || draft;

        if (source) {
            setTitle(source.title || '');
            setDescription(source.description || '');
            setMajor(source.major || 'Computer Science');
            setCourseCode(source.courseCode || '');
            setTagsInput(Array.isArray(source.tags) ? source.tags.join(', ') : '');
            setQuestions(
                Array.isArray(source.questions) && source.questions.length > 0
                    ? source.questions.map((q, idx) => ({
                        id: q.id || `q_${Date.now()}_${idx}`,
                        prompt: q.prompt || '',
                        options: Array.isArray(q.options) ? [...q.options] : ['', ''],
                        correctIndex: Number.isInteger(q.correctIndex)
                            ? q.correctIndex
                            : 0,
                    }))
                    : [makeEmptyQuestion()]
            );
            setIsAiAssisted(Boolean(source.isAiAssisted || draft));
        } else {
            setTitle('');
            setDescription('');
            setMajor('Computer Science');
            setCourseCode('');
            setTagsInput('');
            setQuestions([makeEmptyQuestion()]);
            setIsAiAssisted(false);
        }

        setErrors({});
        setQuestionErrors({});

        navigation.setOptions({
            title: isEditing
                ? 'Edit Quiz'
                : draft
                    ? 'Review AI Draft'
                    : 'New Quiz',
        });
    }, [sessionKey]);

    const parsedTags = normalizeTagsList(tagsInput, 5);

    const updateQuestion = useCallback((qIndex, updater) => {
        setQuestions((prev) =>
            prev.map((q, idx) => (idx === qIndex ? updater(q) : q))
        );
        setQuestionErrors((prev) => {
            if (!prev[qIndex]) return prev;
            const next = { ...prev };
            delete next[qIndex];
            return next;
        });
    }, []);

    const handlePromptChange = useCallback(
        (qIndex, text) => {
            updateQuestion(qIndex, (curr) => ({ ...curr, prompt: text }));
        },
        [updateQuestion]
    );

    const handleSelectCorrect = useCallback(
        (qIndex, optIndex) => {
            hapticSelection();
            updateQuestion(qIndex, (curr) => ({ ...curr, correctIndex: optIndex }));
        },
        [updateQuestion]
    );

    const handleOptionChange = useCallback(
        (qIndex, optIndex, text) => {
            updateQuestion(qIndex, (curr) => {
                const nextOpts = [...curr.options];
                nextOpts[optIndex] = text;
                return { ...curr, options: nextOpts };
            });
        },
        [updateQuestion]
    );

    const handleAddOption = useCallback(
        (qIndex) => {
            updateQuestion(qIndex, (q) => {
                if (q.options.length >= 4) return q;
                return { ...q, options: [...q.options, ''] };
            });
        },
        [updateQuestion]
    );

    const handleRemoveOption = useCallback(
        (qIndex, optIndex) => {
            updateQuestion(qIndex, (q) => {
                if (q.options.length <= 2) return q;
                const nextOptions = q.options.filter((_, idx) => idx !== optIndex);
                let nextCorrect = q.correctIndex;
                if (optIndex === q.correctIndex) {
                    nextCorrect = 0;
                } else if (optIndex < q.correctIndex) {
                    nextCorrect = q.correctIndex - 1;
                }
                return { ...q, options: nextOptions, correctIndex: nextCorrect };
            });
        },
        [updateQuestion]
    );

    const handleRemoveQuestion = useCallback(
        (qIndex) => {
            setQuestions((prev) => {
                if (prev.length <= 1) {
                    showToast('A quiz must have at least 1 question', 'info');
                    return prev;
                }
                return prev.filter((_, idx) => idx !== qIndex);
            });
        },
        [showToast]
    );

    const handleRegenerateQuestion = useCallback(
        async (qIndex) => {
            const snap = formRef.current;
            if (snap.regeneratingIndex !== null || snap.saving) return;

            const target = snap.questions[qIndex];
            if (!snap.title.trim() && !target?.prompt?.trim()) {
                showToast('Enter a quiz title or question first', 'info');
                return;
            }

            setRegeneratingIndex(qIndex);
            try {
                const replacement = await regenerateSingleQuestion({
                    quizTitle: snap.title,
                    major: snap.major,
                    courseCode: snap.courseCode,
                    currentQuestion: target,
                    existingPrompts: snap.questions.map((q) => q.prompt),
                });

                updateQuestion(qIndex, () => replacement);
                setIsAiAssisted(true);
                showToast(`Question ${qIndex + 1} regenerated`, 'success');
            } catch (error) {
                showToast(
                    error.message || 'Could not regenerate this question.',
                    'error'
                );
            } finally {
                setRegeneratingIndex(null);
            }
        },
        [showToast, updateQuestion]
    );

    function handleAddQuestion() {
        if (questions.length >= 50) {
            showToast('A quiz can have at most 50 questions', 'info');
            return;
        }
        setQuestions((prev) => [...prev, makeEmptyQuestion()]);
    }

    async function handleSaveQuiz() {
        const rawTags = tagsInput
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);

        if (rawTags.length > 5) {
            setErrors((prev) => ({
                ...prev,
                tags: 'Enter at most 5 comma-separated tags.',
            }));
            showToast('Enter at most 5 tags', 'error');
            return;
        }

        const validation = validateQuizForm({
            title,
            major,
            courseCode,
            tags: parsedTags,
            questions,
        });

        setErrors(validation.errors);
        setQuestionErrors(validation.questionErrors);

        if (!validation.isValid) {
            showToast('Fix the highlighted fields before publishing', 'error');
            return;
        }

        setSaving(true);
        try {
            if (isEditing) {
                await updateQuiz(existingQuiz.id, {
                    title,
                    description,
                    major,
                    courseCode,
                    tags: parsedTags,
                    questions,
                    isAiAssisted,
                });

                showToast('Quiz changes saved', 'success');
                navigation.goBack();
            } else {
                const authorName =
                    userProfile?.displayName || user?.displayName || 'Anonymous';

                await createQuiz({
                    authorId: user.uid,
                    authorName,
                    title,
                    description,
                    major,
                    courseCode,
                    tags: parsedTags,
                    questions,
                    isAiAssisted,
                });

                await refreshUserProfile();

                showToast('Quiz published to Explore!', 'success');
                navigation.popToTop();
                navigation.navigate('ExploreTab', { screen: 'HomeFeed' });
            }
        } catch (error) {
            showToast(getFirebaseErrorMessage(error), 'error');
        } finally {
            setSaving(false);
        }
    }

    const busy = saving || regeneratingIndex !== null;

    return (
        <KeyboardAvoidingView
            style={[styles.flex, { backgroundColor: theme.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {draft && !isEditing ? (
                    <Card style={styles.draftBanner}>
                        <Text style={[styles.draftTitle, { color: theme.accent }]}>
                            AI Draft Ready for Review
                        </Text>
                        <Text style={[styles.hint, { color: theme.textMuted }]}>
                            Check every question below before publishing. Tap the sparkle icon
                            on any question to replace it with a new AI option.
                        </Text>
                    </Card>
                ) : null}

                <Card style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                        Quiz Details
                    </Text>

                    <Input
                        label="Title *"
                        value={title}
                        onChangeText={(text) => {
                            setTitle(text);
                            if (errors.title) setErrors((p) => ({ ...p, title: null }));
                        }}
                        placeholder="e.g. Mobile App Development Midterm Review"
                        error={errors.title}
                        editable={!busy}
                    />

                    <Input
                        label="Description (optional)"
                        value={description}
                        onChangeText={setDescription}
                        placeholder="Short summary of what topics are covered"
                        multiline
                        numberOfLines={2}
                        inputStyle={styles.multilineInput}
                        editable={!busy}
                    />

                    <View style={styles.fieldGroup}>
                        <Text style={[styles.label, { color: theme.text }]}>Major *</Text>
                        <View style={styles.chipsRow}>
                            {PRESET_MAJORS.map((item) => (
                                <TagChip
                                    key={item}
                                    label={item}
                                    compact
                                    selected={major === item}
                                    onPress={() => {
                                        setMajor(item);
                                        if (errors.major) setErrors((p) => ({ ...p, major: null }));
                                    }}
                                />
                            ))}
                        </View>
                        <Input
                            value={major}
                            onChangeText={(text) => {
                                setMajor(text);
                                if (errors.major) setErrors((p) => ({ ...p, major: null }));
                            }}
                            placeholder="e.g. Computer Science"
                            error={errors.major}
                            editable={!busy}
                        />
                    </View>

                    <Input
                        label="Course Code *"
                        value={courseCode}
                        onChangeText={(text) => {
                            setCourseCode(text);
                            if (errors.courseCode) {
                                setErrors((p) => ({ ...p, courseCode: null }));
                            }
                        }}
                        placeholder="e.g. CSC303"
                        autoCapitalize="characters"
                        autoCorrect={false}
                        error={errors.courseCode}
                        editable={!busy}
                    />

                    <Input
                        label="Tags (comma-separated, max 5)"
                        value={tagsInput}
                        onChangeText={(text) => {
                            setTagsInput(text);
                            if (errors.tags) setErrors((p) => ({ ...p, tags: null }));
                        }}
                        placeholder="e.g. computer science, react native, firebase"
                        autoCapitalize="none"
                        autoCorrect={false}
                        error={errors.tags}
                        editable={!busy}
                    />

                    {parsedTags.length > 0 ? (
                        <View style={styles.chipsRow}>
                            {parsedTags.map((tag) => (
                                <TagChip key={tag} label={`#${tag}`} compact />
                            ))}
                        </View>
                    ) : null}
                </Card>

                <View style={styles.questionsHeader}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                        Questions ({questions.length}/50)
                    </Text>
                    {errors.questions ? (
                        <Text style={[styles.errorNote, { color: theme.danger }]}>
                            {errors.questions}
                        </Text>
                    ) : null}
                </View>

                {questions.map((q, qIndex) => (
                    <QuestionCard
                        key={q.id}
                        question={q}
                        qIndex={qIndex}
                        canRemoveQuestion={questions.length > 1}
                        error={questionErrors[qIndex]}
                        isRegenerating={regeneratingIndex === qIndex}
                        busy={busy}
                        theme={theme}
                        onPromptChange={handlePromptChange}
                        onSelectCorrect={handleSelectCorrect}
                        onOptionChange={handleOptionChange}
                        onAddOption={handleAddOption}
                        onRemoveOption={handleRemoveOption}
                        onRemoveQuestion={handleRemoveQuestion}
                        onRegenerateQuestion={handleRegenerateQuestion}
                    />
                ))}

                <Button
                    title="+ Add Question"
                    variant="outline"
                    disabled={busy || questions.length >= 50}
                    onPress={handleAddQuestion}
                />

                <Button
                    title={isEditing ? 'Save Changes' : 'Publish Quiz'}
                    loading={saving}
                    disabled={regeneratingIndex !== null}
                    onPress={handleSaveQuiz}
                />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    container: {
        padding: 16,
        gap: 14,
        paddingBottom: 36,
    },
    card: {
        gap: 12,
    },
    draftBanner: {
        gap: 4,
    },
    draftTitle: {
        fontSize: 15,
        fontFamily: FONTS.bold,
    },
    sectionTitle: {
        fontSize: 17,
        fontFamily: FONTS.bold,
    },
    label: {
        fontSize: 14,
        fontFamily: FONTS.semibold,
    },
    hint: {
        fontSize: 12,
        fontFamily: FONTS.regular,
        lineHeight: 17,
    },
    errorNote: {
        fontSize: 12,
        fontFamily: FONTS.medium,
    },
    fieldGroup: {
        gap: 8,
    },
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    multilineInput: {
        minHeight: 56,
        textAlignVertical: 'top',
    },
    promptMultiline: {
        minHeight: 48,
        textAlignVertical: 'top',
    },
    optionMultiline: {
        minHeight: 40,
        paddingVertical: 8,
        textAlignVertical: 'center',
    },
    questionsHeader: {
        marginTop: 4,
        gap: 4,
    },
    questionCard: {
        gap: 10,
    },
    questionTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    questionHeaderActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconActionBtn: {
        padding: 4,
    },
    questionTitle: {
        fontSize: 15,
        fontFamily: FONTS.bold,
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    correctToggle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    letterLabel: {
        fontFamily: FONTS.bold,
        fontSize: 13,
    },
    optionInputWrap: {
        flex: 1,
    },
    removeOptBtn: {
        padding: 4,
    },
    addOptBtn: {
        alignSelf: 'flex-start',
        paddingVertical: 4,
    },
    addOptText: {
        fontFamily: FONTS.semibold,
        fontSize: 13,
    },
});