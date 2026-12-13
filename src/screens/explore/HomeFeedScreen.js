import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
    FlatList,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import QuizCard from '../../components/QuizCard';
import TagChip from '../../components/TagChip';
import Button from '../../components/Button';
import PressableScale from '../../components/PressableScale';
import EmptyState from '../../components/EmptyState';
import FilterBottomSheet from '../../components/FilterBottomSheet';
import { SkeletonList } from '../../components/SkeletonLoader';
import { fetchQuizzesPage } from '../../services/quizService';
import { SORT_OPTIONS } from '../../utils/constants';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { hapticLight, hapticSelection } from '../../utils/haptics';
import { FONTS } from '../../utils/typography';

export default function HomeFeedScreen({ navigation }) {
    const { user, userProfile } = useAuth();
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const [sortBy, setSortBy] = useState('newest');
    const [filterType, setFilterType] = useState('all');
    const [filterValue, setFilterValue] = useState('');
    const [filterSheetVisible, setFilterSheetVisible] = useState(false);

    const [quizzes, setQuizzes] = useState([]);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(false);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    useLayoutEffect(() => {
        navigation.setOptions({ headerShown: false });
    }, [navigation]);

    const loadFeed = useCallback(
        async ({ reset = true, cursor = null, isRefresh = false } = {}) => {
            if (reset) {
                if (isRefresh) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }
            } else {
                setLoadingMore(true);
            }

            setErrorMessage('');

            try {
                const result = await fetchQuizzesPage({
                    sortBy,
                    filterType,
                    filterValue,
                    lastDoc: reset ? null : cursor,
                });

                setQuizzes((prev) =>
                    reset ? result.items : [...prev, ...result.items]
                );
                setLastDoc(result.lastDoc);
                setHasMore(result.hasMore);
            } catch (error) {
                setErrorMessage(getFirebaseErrorMessage(error));
            } finally {
                setLoading(false);
                setRefreshing(false);
                setLoadingMore(false);
            }
        },
        [sortBy, filterType, filterValue]
    );

    useEffect(() => {
        loadFeed({ reset: true });
    }, [loadFeed]);

    function handleApplyFilter(nextType, nextValue) {
        setFilterType(nextType);
        setFilterValue(nextValue);
    }

    function handleClearFilter() {
        hapticSelection();
        setFilterType('all');
        setFilterValue('');
    }

    const fullName = userProfile?.displayName || user?.displayName || '';
    const firstName = fullName.trim().split(/\s+/)[0] || '';
    const hasActiveFilter = filterType !== 'all' && Boolean(filterValue);

    const activeFilterLabel =
        filterType === 'major'
            ? `Major: ${filterValue}`
            : filterType === 'courseCode'
                ? `Course: ${filterValue.toUpperCase()}`
                : `Tag: #${filterValue.toLowerCase()}`;

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View
                style={[
                    styles.header,
                    {
                        paddingTop: Math.max(insets.top + 10, 18),
                        backgroundColor: theme.surface,
                        borderBottomColor: theme.border,
                    },
                ]}
            >
                <View style={styles.greetingRow}>
                    <View style={styles.greetingText}>
                        <Text
                            style={[styles.greetingTitle, { color: theme.text }]}
                            numberOfLines={1}
                        >
                            {firstName ? `Hi, ${firstName}` : 'Explore Quizzes'}
                        </Text>
                        <Text style={[styles.greetingSubtitle, { color: theme.textMuted }]}>
                            Find a course quiz or test yourself
                        </Text>
                    </View>

                    <PressableScale
                        activeScale={0.94}
                        onPress={() => {
                            hapticLight();
                            setFilterSheetVisible(true);
                        }}
                        contentStyle={[
                            styles.filterBtn,
                            {
                                backgroundColor: hasActiveFilter
                                    ? theme.accent
                                    : theme.background,
                                borderColor: hasActiveFilter ? theme.accent : theme.border,
                            },
                        ]}
                    >
                        <Ionicons
                            name="options-outline"
                            size={17}
                            color={hasActiveFilter ? theme.accentText : theme.text}
                        />
                        <Text
                            style={[
                                styles.filterBtnText,
                                { color: hasActiveFilter ? theme.accentText : theme.text },
                            ]}
                        >
                            {hasActiveFilter ? 'Filter (1)' : 'Filter'}
                        </Text>
                    </PressableScale>
                </View>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.sortRow}
                >
                    {SORT_OPTIONS.map((option) => (
                        <TagChip
                            key={option.id}
                            label={option.label}
                            selected={sortBy === option.id}
                            onPress={() => setSortBy(option.id)}
                        />
                    ))}
                </ScrollView>

                {hasActiveFilter ? (
                    <View style={styles.activeFilterWrap}>
                        <TouchableOpacity
                            activeOpacity={0.75}
                            onPress={handleClearFilter}
                            style={[
                                styles.activePill,
                                {
                                    backgroundColor: theme.accentSoft,
                                    borderColor: theme.accent,
                                },
                            ]}
                        >
                            <Text
                                style={[styles.activePillText, { color: theme.accent }]}
                                numberOfLines={1}
                            >
                                {activeFilterLabel}
                            </Text>
                            <Ionicons name="close-circle" size={16} color={theme.accent} />
                        </TouchableOpacity>
                    </View>
                ) : null}
            </View>

            {errorMessage ? (
                <EmptyState
                    icon="cloud-offline-outline"
                    title="Could not load quizzes"
                    subtitle={errorMessage}
                    actionLabel="Try Again"
                    onAction={() => loadFeed({ reset: true })}
                />
            ) : loading ? (
                <SkeletonList count={4} />
            ) : (
                <FlatList
                    data={quizzes}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => loadFeed({ reset: true, isRefresh: true })}
                            tintColor={theme.accent}
                        />
                    }
                    renderItem={({ item }) => (
                        <QuizCard
                            quiz={item}
                            onPress={() =>
                                navigation.navigate('QuizDetail', {
                                    quizId: item.id,
                                    initialQuiz: item,
                                })
                            }
                        />
                    )}
                    ListEmptyComponent={
                        <EmptyState
                            icon={hasActiveFilter ? 'funnel-outline' : 'school-outline'}
                            title={
                                hasActiveFilter
                                    ? 'No matching quizzes'
                                    : 'No quizzes published yet'
                            }
                            subtitle={
                                hasActiveFilter
                                    ? `Nothing matched "${filterValue}". Clear your filter to browse all quizzes.`
                                    : 'Be the first to share a quiz for your course.'
                            }
                            actionLabel={hasActiveFilter ? 'Clear Filter' : 'Create a Quiz'}
                            onAction={
                                hasActiveFilter
                                    ? handleClearFilter
                                    : () => navigation.navigate('CreateTab')
                            }
                        />
                    }
                    ListFooterComponent={
                        hasMore ? (
                            <Button
                                title="Load More Quizzes"
                                variant="outline"
                                loading={loadingMore}
                                onPress={() => loadFeed({ reset: false, cursor: lastDoc })}
                                style={styles.loadMoreBtn}
                            />
                        ) : null
                    }
                />
            )}

            <FilterBottomSheet
                visible={filterSheetVisible}
                activeType={filterType}
                activeValue={filterValue}
                onClose={() => setFilterSheetVisible(false)}
                onApply={handleApplyFilter}
                onClear={handleClearFilter}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        borderBottomWidth: 1,
        paddingBottom: 12,
        gap: 12,
    },
    greetingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        gap: 12,
    },
    greetingText: {
        flex: 1,
        gap: 2,
    },
    greetingTitle: {
        fontSize: 22,
        fontFamily: FONTS.extrabold,
    },
    greetingSubtitle: {
        fontSize: 13,
        fontFamily: FONTS.regular,
    },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 13,
        paddingVertical: 9,
        borderRadius: 12,
        borderWidth: 1,
    },
    filterBtnText: {
        fontSize: 13,
        fontFamily: FONTS.semibold,
    },
    sortRow: {
        paddingHorizontal: 16,
        gap: 8,
    },
    activeFilterWrap: {
        paddingHorizontal: 16,
        flexDirection: 'row',
    },
    activePill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 11,
        paddingVertical: 6,
        borderRadius: 999,
        borderWidth: 1,
        maxWidth: '100%',
    },
    activePillText: {
        fontSize: 12.5,
        fontFamily: FONTS.semibold,
        flexShrink: 1,
    },
    listContent: {
        padding: 16,
        gap: 12,
        flexGrow: 1,
        paddingBottom: 28,
    },
    loadMoreBtn: {
        marginTop: 6,
        marginBottom: 12,
    },
});