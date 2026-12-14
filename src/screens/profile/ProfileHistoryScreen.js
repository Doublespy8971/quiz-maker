import React, {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import {
    Animated,
    Easing,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/Card';
import Button from '../../components/Button';
import TagChip from '../../components/TagChip';
import EmptyState from '../../components/EmptyState';
import ConfirmModal from '../../components/ConfirmModal';
import { SkeletonList } from '../../components/SkeletonLoader';
import {
    deleteQuiz,
    fetchUserAttempts,
    fetchUserQuizzes,
} from '../../services/quizService';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { hapticLight, hapticSelection } from '../../utils/haptics';
import { FONTS } from '../../utils/typography';

function formatTimestamp(timestamp) {
    if (!timestamp) return 'Just now';
    const date =
        typeof timestamp.toDate === 'function'
            ? timestamp.toDate()
            : new Date(timestamp);

    if (Number.isNaN(date.getTime())) return '';

    return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

export default function ProfileHistoryScreen({ navigation }) {
    const { user, userProfile, refreshUserProfile } = useAuth();
    const { theme } = useTheme();
    const { showToast } = useToast();

    const [activeTab, setActiveTab] = useState('quizzes');
    const [segmentInnerWidth, setSegmentInnerWidth] = useState(0);
    const [myQuizzes, setMyQuizzes] = useState([]);
    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [quizToDelete, setQuizToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const tabAnim = useRef(new Animated.Value(0)).current;
    const hasLoadedRef = useRef(false);

    useLayoutEffect(() => {
        navigation.setOptions({
            headerRight: () => (
                <TouchableOpacity
                    onPress={() => {
                        hapticLight();
                        navigation.navigate('Settings');
                    }}
                    style={[
                        styles.headerIconBtn,
                        { backgroundColor: theme.accentSoft },
                    ]}
                    accessibilityLabel="Open Settings"
                >
                    <Ionicons name="settings-outline" size={20} color={theme.accent} />
                </TouchableOpacity>
            ),
        });
    }, [navigation, theme.accent, theme.accentSoft]);

    useEffect(() => {
        Animated.timing(tabAnim, {
            toValue: activeTab === 'quizzes' ? 0 : 1,
            duration: 150,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        }).start();
    }, [activeTab, tabAnim]);

    const loadProfileData = useCallback(
        async ({ isRefresh = false } = {}) => {
            if (!user?.uid) return;

            if (isRefresh) {
                setRefreshing(true);
            } else if (!hasLoadedRef.current) {
                setLoading(true);
            }
            setErrorMessage('');

            try {
                const [quizzesData, attemptsData] = await Promise.all([
                    fetchUserQuizzes(user.uid),
                    fetchUserAttempts(user.uid),
                ]);
                setMyQuizzes(quizzesData);
                setAttempts(attemptsData);
                hasLoadedRef.current = true;
            } catch (error) {
                setErrorMessage(getFirebaseErrorMessage(error));
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [user?.uid]
    );

    useFocusEffect(
        useCallback(() => {
            loadProfileData();
        }, [loadProfileData])
    );

    function handleSwitchTab(nextTab) {
        if (nextTab === activeTab) return;
        hapticSelection();
        setActiveTab(nextTab);
    }

    async function handleConfirmDelete() {
        if (!quizToDelete || deleting) return;

        const targetId = quizToDelete.id;
        setDeleting(true);
        try {
            await deleteQuiz(targetId, user.uid);
            setMyQuizzes((prev) => prev.filter((item) => item.id !== targetId));
            await refreshUserProfile();
            setQuizToDelete(null);
            showToast('Quiz deleted', 'success');
        } catch (error) {
            setQuizToDelete(null);
            showToast(getFirebaseErrorMessage(error), 'error');
        } finally {
            setDeleting(false);
        }
    }

    const displayName =
        userProfile?.displayName || user?.displayName || 'Quiz Maker User';

    const avgScore =
        attempts.length > 0
            ? Math.round(
                attempts.reduce((sum, item) => sum + Number(item.percentage || 0), 0) /
                attempts.length
            )
            : null;

    const pillWidth = segmentInnerWidth > 0 ? segmentInnerWidth / 2 : 0;
    const pillTranslateX = tabAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, pillWidth],
    });

    function renderHeader() {
        return (
            <View style={styles.headerWrap}>
                <Card style={styles.profileCard}>
                    <View style={styles.userRow}>
                        <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
                            <Text style={[styles.avatarText, { color: theme.accentText }]}>
                                {displayName.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                        <View style={styles.userInfo}>
                            <Text
                                style={[styles.name, { color: theme.text }]}
                                numberOfLines={1}
                            >
                                {displayName}
                            </Text>
                            <Text
                                style={[styles.email, { color: theme.textMuted }]}
                                numberOfLines={1}
                            >
                                {user?.email}
                            </Text>
                        </View>
                    </View>

                    <View style={[styles.statsRow, { borderTopColor: theme.border }]}>
                        <View style={styles.statBox}>
                            <Text style={[styles.statValue, { color: theme.text }]}>
                                {myQuizzes.length}
                            </Text>
                            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                                My Quizzes
                            </Text>
                        </View>
                        <View style={[styles.divider, { backgroundColor: theme.border }]} />
                        <View style={styles.statBox}>
                            <Text style={[styles.statValue, { color: theme.text }]}>
                                {attempts.length}
                            </Text>
                            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                                Attempts
                            </Text>
                        </View>
                        <View style={[styles.divider, { backgroundColor: theme.border }]} />
                        <View style={styles.statBox}>
                            <Text style={[styles.statValue, { color: theme.text }]}>
                                {avgScore !== null ? `${avgScore}%` : '—'}
                            </Text>
                            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                                Avg Score
                            </Text>
                        </View>
                    </View>
                </Card>

                <View
                    style={[
                        styles.segmentBar,
                        { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}
                >
                    <View
                        style={styles.segmentInner}
                        onLayout={(e) => {
                            const nextWidth = Math.round(e.nativeEvent.layout.width);
                            if (nextWidth > 0 && nextWidth !== segmentInnerWidth) {
                                setSegmentInnerWidth(nextWidth);
                            }
                        }}
                    >
                        {pillWidth > 0 ? (
                            <Animated.View
                                pointerEvents="none"
                                style={[
                                    styles.segmentPill,
                                    {
                                        width: pillWidth,
                                        backgroundColor: theme.accent,
                                        transform: [{ translateX: pillTranslateX }],
                                    },
                                ]}
                            />
                        ) : null}

                        <Pressable
                            onPress={() => handleSwitchTab('quizzes')}
                            style={styles.segmentBtn}
                        >
                            <Text
                                style={[
                                    styles.segmentText,
                                    {
                                        color:
                                            activeTab === 'quizzes' ? theme.accentText : theme.text,
                                    },
                                ]}
                            >
                                My Quizzes ({myQuizzes.length})
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={() => handleSwitchTab('attempts')}
                            style={styles.segmentBtn}
                        >
                            <Text
                                style={[
                                    styles.segmentText,
                                    {
                                        color:
                                            activeTab === 'attempts' ? theme.accentText : theme.text,
                                    },
                                ]}
                            >
                                Past Attempts ({attempts.length})
                            </Text>
                        </Pressable>
                    </View>
                </View>

                {errorMessage ? (
                    <View
                        style={[
                            styles.errorBanner,
                            {
                                borderColor: theme.danger,
                                backgroundColor: theme.dangerSoft,
                            },
                        ]}
                    >
                        <Text style={[styles.errorText, { color: theme.danger }]}>
                            {errorMessage}
                        </Text>
                    </View>
                ) : null}
            </View>
        );
    }

    function renderMyQuizItem({ item }) {
        const avg = Number(item.averageRating || 0);

        return (
            <Card style={styles.itemCard}>
                <View style={[styles.coursePill, { backgroundColor: theme.accentSoft }]}>
                    <Text style={[styles.courseMeta, { color: theme.accent }]}>
                        {item.courseCode} • {item.major}
                    </Text>
                </View>

                <Text style={[styles.itemTitle, { color: theme.text }]}>
                    {item.title}
                </Text>

                {Array.isArray(item.tags) && item.tags.length > 0 ? (
                    <View style={styles.tagsRow}>
                        {item.tags.map((tag) => (
                            <TagChip key={tag} label={`#${tag}`} compact />
                        ))}
                    </View>
                ) : null}

                <Text style={[styles.itemMeta, { color: theme.textMuted }]}>
                    {item.questionCount || item.questions?.length || 0} Questions •{' '}
                    {item.attemptCount || 0} Attempts •{' '}
                    {item.ratingCount > 0
                        ? `${avg.toFixed(1)} ★ (${item.ratingCount})`
                        : 'No ratings'}
                </Text>

                <View style={styles.cardActions}>
                    <Button
                        title="Edit"
                        variant="outline"
                        disabled={deleting}
                        onPress={() =>
                            navigation.navigate('QuizEditor', {
                                mode: 'edit',
                                existingQuiz: item,
                                sessionKey: `${item.id}_${Date.now()}`,
                            })
                        }
                        style={styles.actionBtn}
                    />
                    <Button
                        title="Delete"
                        variant="danger"
                        disabled={deleting}
                        onPress={() => setQuizToDelete(item)}
                        style={styles.actionBtn}
                    />
                </View>
            </Card>
        );
    }

    function renderAttemptItem({ item }) {
        const pct = Number(item.percentage || 0);
        const scoreColor =
            pct >= 70 ? theme.success : pct >= 40 ? theme.warning : theme.danger;

        return (
            <Card style={styles.attemptCard}>
                <View style={styles.attemptInfo}>
                    <Text
                        style={[styles.itemTitle, { color: theme.text }]}
                        numberOfLines={2}
                    >
                        {item.quizTitle || 'Untitled Quiz'}
                    </Text>
                    <Text style={[styles.itemMeta, { color: theme.textMuted }]}>
                        Score: {item.score} / {item.totalQuestions} •{' '}
                        {formatTimestamp(item.completedAt)}
                    </Text>
                </View>

                <View
                    style={[
                        styles.scoreBadge,
                        { backgroundColor: theme.background, borderColor: scoreColor },
                    ]}
                >
                    <Text style={[styles.scoreBadgeText, { color: scoreColor }]}>
                        {pct}%
                    </Text>
                </View>
            </Card>
        );
    }

    const activeData = activeTab === 'quizzes' ? myQuizzes : attempts;

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {loading && !refreshing ? (
                <SkeletonList count={4} />
            ) : (
                <FlatList
                    data={activeData}
                    keyExtractor={(item) => item.id}
                    ListHeaderComponent={renderHeader()}
                    contentContainerStyle={styles.listContent}
                    initialNumToRender={6}
                    windowSize={7}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => loadProfileData({ isRefresh: true })}
                            tintColor={theme.accent}
                        />
                    }
                    renderItem={
                        activeTab === 'quizzes' ? renderMyQuizItem : renderAttemptItem
                    }
                    ListEmptyComponent={
                        <EmptyState
                            icon={
                                activeTab === 'quizzes'
                                    ? 'create-outline'
                                    : 'trophy-outline'
                            }
                            title={
                                activeTab === 'quizzes'
                                    ? 'No quizzes created yet'
                                    : 'No quiz attempts yet'
                            }
                            subtitle={
                                activeTab === 'quizzes'
                                    ? 'Publish your first manual or AI-assisted quiz to share it with your class.'
                                    : 'Take a quiz on the Explore tab to start tracking your scores here.'
                            }
                            actionLabel={
                                activeTab === 'quizzes' ? 'Create a Quiz' : 'Browse Quizzes'
                            }
                            onAction={() =>
                                navigation.navigate(
                                    activeTab === 'quizzes' ? 'CreateTab' : 'ExploreTab'
                                )
                            }
                        />
                    }
                />
            )}

            <ConfirmModal
                visible={Boolean(quizToDelete)}
                title="Delete Quiz?"
                message={
                    quizToDelete
                        ? `Permanently delete "${quizToDelete.title}"? Past attempt logs stay in history, but this quiz will be removed from Explore.`
                        : ''
                }
                confirmLabel="Delete"
                cancelLabel="Cancel"
                variant="danger"
                icon="trash-outline"
                loading={deleting}
                onCancel={() => {
                    if (!deleting) setQuizToDelete(null);
                }}
                onConfirm={handleConfirmDelete}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerIconBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    listContent: {
        padding: 16,
        gap: 12,
        flexGrow: 1,
        paddingBottom: 32,
    },
    headerWrap: {
        gap: 12,
        marginBottom: 4,
    },
    profileCard: {
        gap: 14,
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 20,
        fontFamily: FONTS.extrabold,
    },
    userInfo: {
        flex: 1,
        gap: 2,
    },
    name: {
        fontSize: 18,
        fontFamily: FONTS.bold,
    },
    email: {
        fontSize: 13,
        fontFamily: FONTS.regular,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: 1,
        paddingTop: 12,
    },
    statBox: {
        flex: 1,
        alignItems: 'center',
        gap: 2,
    },
    statValue: {
        fontSize: 18,
        fontFamily: FONTS.bold,
        fontVariant: ['tabular-nums'],
    },
    statLabel: {
        fontSize: 12,
        fontFamily: FONTS.medium,
    },
    divider: {
        width: 1,
        height: 30,
    },
    segmentBar: {
        borderWidth: 1,
        borderRadius: 14,
        padding: 4,
    },
    segmentInner: {
        flexDirection: 'row',
        position: 'relative',
    },
    segmentPill: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: 0,
        borderRadius: 10,
    },
    segmentBtn: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    segmentText: {
        fontSize: 13,
        fontFamily: FONTS.bold,
        fontVariant: ['tabular-nums'],
    },
    errorBanner: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
    },
    errorText: {
        fontSize: 13,
        fontFamily: FONTS.medium,
    },
    itemCard: {
        gap: 9,
    },
    coursePill: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
    },
    courseMeta: {
        fontSize: 11.5,
        fontFamily: FONTS.bold,
    },
    itemTitle: {
        fontSize: 16,
        fontFamily: FONTS.bold,
        lineHeight: 22,
    },
    itemMeta: {
        fontSize: 12,
        fontFamily: FONTS.medium,
        fontVariant: ['tabular-nums'],
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    cardActions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 4,
    },
    actionBtn: {
        flex: 1,
        minHeight: 40,
    },
    attemptCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    attemptInfo: {
        flex: 1,
        gap: 4,
    },
    scoreBadge: {
        minWidth: 60,
        paddingVertical: 8,
        paddingHorizontal: 10,
        borderRadius: 12,
        borderWidth: 1.5,
        alignItems: 'center',
    },
    scoreBadgeText: {
        fontSize: 15,
        fontFamily: FONTS.extrabold,
        fontVariant: ['tabular-nums'],
    },
});