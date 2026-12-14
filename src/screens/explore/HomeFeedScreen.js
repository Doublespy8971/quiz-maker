import React, {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import {
    Animated,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import QuizCard from '../../components/QuizCard';
import FadeInSlide from '../../components/FadeInSlide';
import TagChip from '../../components/TagChip';
import Button from '../../components/Button';
import PressableScale from '../../components/PressableScale';
import EmptyState from '../../components/EmptyState';
import FilterBottomSheet from '../../components/FilterBottomSheet';
import { SkeletonList } from '../../components/SkeletonLoader';
import { fetchQuizzesPage } from '../../services/quizService';
import { PRESET_COURSES, SORT_OPTIONS } from '../../utils/constants';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { hapticLight, hapticSelection } from '../../utils/haptics';
import { FONTS } from '../../utils/typography';

const GREETING_HEIGHT = 58;
const CACHE_STALE_MS = 30000;

export default function HomeFeedScreen({ navigation }) {
    const { user, userProfile } = useAuth();
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const [sortBy, setSortBy] = useState('newest');
    const [filterType, setFilterType] = useState('all');
    const [filterValue, setFilterValue] = useState('');
    const [filterSheetVisible, setFilterSheetVisible] = useState(false);
    const [headerHeight, setHeaderHeight] = useState(GREETING_HEIGHT + 92);

    const [quizzes, setQuizzes] = useState([]);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(false);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const scrollY = useRef(new Animated.Value(0)).current;
    const feedCacheRef = useRef({});
    const activeKeyRef = useRef('');
    const hasMountedRef = useRef(false);

    const topSafePad = Math.max(insets.top + 8, 16);
    const totalHeaderHeight = topSafePad + headerHeight;
    const cacheKey = `${sortBy}|${filterType}|${filterValue.trim().toLowerCase()}`;
    activeKeyRef.current = cacheKey;

    useLayoutEffect(() => {
        navigation.setOptions({ headerShown: false });
    }, [navigation]);

    const loadFeed = useCallback(
        async ({
            reset = true,
            cursor = null,
            isRefresh = false,
            silent = false,
        } = {}) => {
            const requestKey = cacheKey;

            if (reset) {
                if (isRefresh) {
                    setRefreshing(true);
                } else if (!silent) {
                    const cached = feedCacheRef.current[requestKey];
                    scrollY.setValue(0);

                    if (cached) {
                        setQuizzes(cached.items);
                        setLastDoc(cached.lastDoc);
                        setHasMore(cached.hasMore);
                        setLoading(false);
                        setErrorMessage('');

                        if (Date.now() - cached.fetchedAt < CACHE_STALE_MS) {
                            return;
                        }
                        silent = true;
                    } else {
                        setLoading(true);
                    }
                }
            } else {
                setLoadingMore(true);
            }

            if (!silent) {
                setErrorMessage('');
            }

            try {
                const result = await fetchQuizzesPage({
                    sortBy,
                    filterType,
                    filterValue,
                    lastDoc: reset ? null : cursor,
                });

                if (activeKeyRef.current !== requestKey) return;

                setQuizzes((prev) => {
                    const nextItems = reset ? result.items : [...prev, ...result.items];
                    feedCacheRef.current[requestKey] = {
                        items: nextItems,
                        lastDoc: result.lastDoc,
                        hasMore: result.hasMore,
                        fetchedAt: Date.now(),
                    };
                    return nextItems;
                });

                setLastDoc(result.lastDoc);
                setHasMore(result.hasMore);
                setErrorMessage('');
            } catch (error) {
                if (activeKeyRef.current === requestKey && !silent) {
                    setErrorMessage(getFirebaseErrorMessage(error));
                }
            } finally {
                if (activeKeyRef.current === requestKey) {
                    setLoading(false);
                    setRefreshing(false);
                    setLoadingMore(false);
                }
            }
        },
        [cacheKey, sortBy, filterType, filterValue, scrollY]
    );

    useEffect(() => {
        loadFeed({ reset: true });
    }, [loadFeed]);

    useFocusEffect(
        useCallback(() => {
            if (!hasMountedRef.current) {
                hasMountedRef.current = true;
                return;
            }
            loadFeed({ reset: true, silent: true });
        }, [loadFeed])
    );

    function handleApplyFilter(nextType, nextValue) {
        setFilterType(nextType);
        setFilterValue(nextValue);
    }

    function handleClearFilter() {
        hapticSelection();
        setFilterType('all');
        setFilterValue('');
    }

    function handleQuickCoursePress(courseCode) {
        const isAlreadyActive =
            filterType === 'courseCode' &&
            filterValue.trim().toUpperCase() === courseCode;

        if (isAlreadyActive) {
            setFilterType('all');
            setFilterValue('');
        } else {
            setFilterType('courseCode');
            setFilterValue(courseCode);
        }
    }

    const handleOpenQuiz = useCallback(
        (quiz) => {
            navigation.navigate('QuizDetail', {
                quizId: quiz.id,
                initialQuiz: quiz,
            });
        },
        [navigation]
    );

    const keyExtractor = useCallback((item) => item.id, []);

    const renderItem = useCallback(
        ({ item, index }) => (
            <FadeInSlide index={index}>
                <QuizCard quiz={item} onPress={handleOpenQuiz} />
            </FadeInSlide>
        ),
        [handleOpenQuiz]
    );

    const fullName = userProfile?.displayName || user?.displayName || '';
    const firstName = fullName.trim().split(/\s+/)[0] || '';
    const hasActiveFilter = filterType !== 'all' && Boolean(filterValue);

    const normalizedCourse =
        filterType === 'courseCode' ? filterValue.trim().toUpperCase() : '';
    const isPresetCourseActive =
        filterType === 'courseCode' && PRESET_COURSES.includes(normalizedCourse);
    const showCustomActivePill = hasActiveFilter && !isPresetCourseActive;

    const activeFilterLabel =
        filterType === 'major'
            ? `Major: ${filterValue}`
            : filterType === 'courseCode'
                ? `Course: ${filterValue.toUpperCase()}`
                : `Tag: #${filterValue.toLowerCase()}`;

    const headerTranslateY = scrollY.interpolate({
        inputRange: [0, GREETING_HEIGHT],
        outputRange: [0, -GREETING_HEIGHT],
        extrapolate: 'clamp',
    });

    const greetingOpacity = scrollY.interpolate({
        inputRange: [0, GREETING_HEIGHT * 0.72],
        outputRange: [1, 0],
        extrapolate: 'clamp',
    });

    const greetingParallaxY = scrollY.interpolate({
        inputRange: [0, GREETING_HEIGHT],
        outputRange: [0, 12],
        extrapolate: 'clamp',
    });

    const handleScroll = Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: true }
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View
                pointerEvents="none"
                style={[
                    styles.safeCover,
                    { height: topSafePad, backgroundColor: theme.surface },
                ]}
            />

            <Animated.View
                onLayout={(e) => {
                    const nextHeight = Math.round(e.nativeEvent.layout.height);
                    if (nextHeight > 0 && Math.abs(nextHeight - headerHeight) > 1) {
                        setHeaderHeight(nextHeight);
                    }
                }}
                style={[
                    styles.header,
                    {
                        top: topSafePad,
                        backgroundColor: theme.surface,
                        borderBottomColor: theme.border,
                        transform: [{ translateY: headerTranslateY }],
                    },
                ]}
            >
                <Animated.View
                    style={[
                        styles.greetingBlock,
                        {
                            opacity: greetingOpacity,
                            transform: [{ translateY: greetingParallaxY }],
                        },
                    ]}
                >
                    <Text
                        style={[styles.greetingTitle, { color: theme.text }]}
                        numberOfLines={1}
                    >
                        {firstName ? `Hi, ${firstName}` : 'Explore Quizzes'}
                    </Text>
                    <Text
                        style={[styles.greetingSubtitle, { color: theme.textMuted }]}
                        numberOfLines={1}
                    >
                        Find a course quiz or test yourself
                    </Text>
                </Animated.View>

                <View style={styles.pinnedControls}>
                    <View style={styles.sortFilterRow}>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.sortScroll}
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

                        <View
                            style={[styles.rowDivider, { backgroundColor: theme.border }]}
                        />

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
                                size={16}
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
                        contentContainerStyle={styles.quickRow}
                    >
                        <TagChip
                            label="All Courses"
                            compact
                            selected={!hasActiveFilter}
                            onPress={() => {
                                if (hasActiveFilter) {
                                    setFilterType('all');
                                    setFilterValue('');
                                }
                            }}
                        />
                        {PRESET_COURSES.map((code) => (
                            <TagChip
                                key={code}
                                label={code}
                                compact
                                selected={isPresetCourseActive && normalizedCourse === code}
                                onPress={() => handleQuickCoursePress(code)}
                            />
                        ))}
                    </ScrollView>

                    {showCustomActivePill ? (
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
            </Animated.View>

            {errorMessage ? (
                <View style={[styles.stateWrap, { paddingTop: totalHeaderHeight }]}>
                    <EmptyState
                        icon="cloud-offline-outline"
                        title="Could not load quizzes"
                        subtitle={errorMessage}
                        actionLabel="Try Again"
                        onAction={() => loadFeed({ reset: true, isRefresh: true })}
                    />
                </View>
            ) : loading ? (
                <View style={{ paddingTop: totalHeaderHeight }}>
                    <SkeletonList count={4} />
                </View>
            ) : (
                <Animated.FlatList
                    data={quizzes}
                    keyExtractor={keyExtractor}
                    renderItem={renderItem}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={6}
                    maxToRenderPerBatch={6}
                    windowSize={7}
                    removeClippedSubviews={true}
                    contentContainerStyle={[
                        styles.listContent,
                        { paddingTop: totalHeaderHeight + 14 },
                    ]}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => loadFeed({ reset: true, isRefresh: true })}
                            tintColor={theme.accent}
                            progressViewOffset={totalHeaderHeight}
                        />
                    }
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
    safeCover: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 20,
    },
    header: {
        position: 'absolute',
        left: 0,
        right: 0,
        zIndex: 10,
        borderBottomWidth: 1,
        paddingBottom: 12,
    },
    greetingBlock: {
        height: GREETING_HEIGHT,
        justifyContent: 'center',
        paddingHorizontal: 16,
        paddingBottom: 6,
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
    pinnedControls: {
        gap: 10,
    },
    sortFilterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingRight: 16,
    },
    sortScroll: {
        flex: 1,
    },
    sortRow: {
        paddingLeft: 16,
        paddingRight: 10,
        gap: 8,
        alignItems: 'center',
    },
    rowDivider: {
        width: 1,
        height: 22,
        marginRight: 10,
    },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 12,
        borderWidth: 1,
    },
    filterBtnText: {
        fontSize: 12.5,
        fontFamily: FONTS.semibold,
    },
    quickRow: {
        paddingHorizontal: 16,
        gap: 6,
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
    stateWrap: {
        flex: 1,
    },
    listContent: {
        paddingHorizontal: 16,
        gap: 12,
        flexGrow: 1,
        paddingBottom: 28,
    },
    loadMoreBtn: {
        marginTop: 6,
        marginBottom: 12,
    },
});