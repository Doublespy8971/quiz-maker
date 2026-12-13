import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import QuizCard from '../../components/QuizCard';
import TagChip from '../../components/TagChip';
import Button from '../../components/Button';
import { fetchQuizzesPage } from '../../services/quizService';
import {
    FILTER_TYPES,
    PRESET_COURSES,
    PRESET_MAJORS,
    PRESET_TAGS,
    SORT_OPTIONS,
} from '../../utils/constants';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';

export default function HomeFeedScreen({ navigation }) {
    const { theme } = useTheme();

    const [sortBy, setSortBy] = useState('newest');
    const [filterType, setFilterType] = useState('all');
    const [filterValue, setFilterValue] = useState('');
    const [customFilterInput, setCustomFilterInput] = useState('');

    const [quizzes, setQuizzes] = useState([]);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(false);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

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

                setQuizzes((prev) => (reset ? result.items : [...prev, ...result.items]));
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

    function handleSelectFilterType(nextType) {
        setFilterType(nextType);
        setFilterValue('');
        setCustomFilterInput('');
    }

    function handleApplyCustomFilter() {
        const cleaned = customFilterInput.trim();
        setFilterValue(cleaned);
    }

    function renderFilterOptions() {
        if (filterType === 'all') return null;

        const presets =
            filterType === 'major'
                ? PRESET_MAJORS
                : filterType === 'courseCode'
                    ? PRESET_COURSES
                    : PRESET_TAGS;

        const placeholder =
            filterType === 'major'
                ? 'Exact major (e.g. Computer Science)'
                : filterType === 'courseCode'
                    ? 'Exact course code (e.g. CSC241)'
                    : 'Exact lowercase tag (e.g. oop)';

        return (
            <View style={styles.filterPanel}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipsRow}
                >
                    {presets.map((preset) => {
                        const active = filterValue.toLowerCase() === preset.toLowerCase();
                        return (
                            <TagChip
                                key={preset}
                                label={filterType === 'tag' ? `#${preset}` : preset}
                                selected={active}
                                onPress={() => {
                                    const nextVal = active ? '' : preset;
                                    setFilterValue(nextVal);
                                    setCustomFilterInput(nextVal);
                                }}
                            />
                        );
                    })}
                </ScrollView>

                <View style={styles.customFilterRow}>
                    <TextInput
                        value={customFilterInput}
                        onChangeText={setCustomFilterInput}
                        placeholder={placeholder}
                        placeholderTextColor={theme.textMuted}
                        autoCapitalize={filterType === 'courseCode' ? 'characters' : 'none'}
                        autoCorrect={false}
                        onSubmitEditing={handleApplyCustomFilter}
                        style={[
                            styles.customInput,
                            {
                                backgroundColor: theme.surface,
                                borderColor: theme.border,
                                color: theme.text,
                            },
                        ]}
                    />
                    <TouchableOpacity
                        onPress={handleApplyCustomFilter}
                        style={[styles.applyBtn, { backgroundColor: theme.accent }]}
                    >
                        <Text style={[styles.applyBtnText, { color: theme.accentText }]}>
                            Apply
                        </Text>
                    </TouchableOpacity>
                    {filterValue ? (
                        <TouchableOpacity
                            onPress={() => {
                                setFilterValue('');
                                setCustomFilterInput('');
                            }}
                            style={[styles.clearBtn, { borderColor: theme.border }]}
                        >
                            <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '600' }}>
                                Clear
                            </Text>
                        </TouchableOpacity>
                    ) : null}
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View
                style={[
                    styles.controls,
                    { backgroundColor: theme.surface, borderBottomColor: theme.border },
                ]}
            >
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipsRow}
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

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipsRow}
                >
                    {FILTER_TYPES.map((type) => (
                        <TagChip
                            key={type.id}
                            label={`Filter: ${type.label}`}
                            selected={filterType === type.id}
                            compact
                            onPress={() => handleSelectFilterType(type.id)}
                        />
                    ))}
                </ScrollView>

                {renderFilterOptions()}
            </View>

            {errorMessage ? (
                <View style={styles.centerBox}>
                    <Text style={[styles.errorText, { color: theme.danger }]}>
                        {errorMessage}
                    </Text>
                    <Button title="Try Again" onPress={() => loadFeed({ reset: true })} />
                </View>
            ) : loading ? (
                <View style={styles.centerBox}>
                    <ActivityIndicator size="large" color={theme.accent} />
                    <Text style={{ color: theme.textMuted }}>Loading quizzes...</Text>
                </View>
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
                        <View style={styles.emptyBox}>
                            <Text style={[styles.emptyTitle, { color: theme.text }]}>
                                No quizzes found
                            </Text>
                            <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
                                {filterValue
                                    ? `No quizzes match "${filterValue}". Try clearing your filter or switching tabs.`
                                    : 'No quizzes have been published yet.'}
                            </Text>
                        </View>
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
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    controls: {
        paddingVertical: 10,
        borderBottomWidth: 1,
        gap: 8,
    },
    chipsRow: {
        paddingHorizontal: 16,
        gap: 8,
    },
    filterPanel: {
        gap: 8,
    },
    customFilterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        gap: 8,
    },
    customInput: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 12,
        height: 40,
        fontSize: 13,
    },
    applyBtn: {
        height: 40,
        paddingHorizontal: 14,
        borderRadius: 10,
        justifyContent: 'center',
    },
    applyBtnText: {
        fontSize: 13,
        fontWeight: '600',
    },
    clearBtn: {
        height: 40,
        paddingHorizontal: 10,
        borderRadius: 10,
        borderWidth: 1,
        justifyContent: 'center',
    },
    listContent: {
        padding: 16,
        gap: 12,
        flexGrow: 1,
    },
    centerBox: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        gap: 12,
    },
    errorText: {
        textAlign: 'center',
        fontSize: 14,
    },
    emptyBox: {
        alignItems: 'center',
        paddingVertical: 48,
        paddingHorizontal: 20,
        gap: 8,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    emptySubtitle: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    loadMoreBtn: {
        marginTop: 6,
        marginBottom: 20,
    },
});