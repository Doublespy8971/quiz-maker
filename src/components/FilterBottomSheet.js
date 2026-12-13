import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import TagChip from './TagChip';
import Button from './Button';
import {
    PRESET_COURSES,
    PRESET_MAJORS,
    PRESET_TAGS,
} from '../utils/constants';
import { hapticSelection } from '../utils/haptics';
import { FONTS } from '../utils/typography';

const SHEET_TYPES = [
    { id: 'major', label: 'Major', icon: 'school-outline' },
    { id: 'courseCode', label: 'Course', icon: 'book-outline' },
    { id: 'tag', label: 'Tag', icon: 'pricetag-outline' },
];

export default function FilterBottomSheet({
    visible,
    activeType,
    activeValue,
    onClose,
    onApply,
    onClear,
}) {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const [mounted, setMounted] = useState(visible);
    const [draftType, setDraftType] = useState('major');
    const [draftValue, setDraftValue] = useState('');

    const backdropOpacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(420)).current;

    useEffect(() => {
        if (visible) {
            setDraftType(activeType === 'all' ? 'major' : activeType);
            setDraftValue(activeValue || '');
            setMounted(true);

            Animated.parallel([
                Animated.timing(backdropOpacity, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.spring(translateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    speed: 20,
                    bounciness: 3,
                }),
            ]).start();
        } else if (mounted) {
            Animated.parallel([
                Animated.timing(backdropOpacity, {
                    toValue: 0,
                    duration: 180,
                    useNativeDriver: true,
                }),
                Animated.timing(translateY, {
                    toValue: 420,
                    duration: 180,
                    useNativeDriver: true,
                }),
            ]).start(({ finished }) => {
                if (finished) setMounted(false);
            });
        }
    }, [visible, activeType, activeValue, backdropOpacity, mounted, translateY]);

    if (!mounted) return null;

    const presets =
        draftType === 'major'
            ? PRESET_MAJORS
            : draftType === 'courseCode'
                ? PRESET_COURSES
                : PRESET_TAGS;

    const placeholder =
        draftType === 'major'
            ? 'Exact major (e.g. Computer Science)'
            : draftType === 'courseCode'
                ? 'Exact course code (e.g. CSC241)'
                : 'Exact lowercase tag (e.g. oop)';

    function handleSwitchType(nextType) {
        hapticSelection();
        setDraftType(nextType);
        setDraftValue('');
    }

    function handleApplyPress() {
        const cleaned = draftValue.trim();
        if (!cleaned) {
            onClear();
        } else {
            onApply(draftType, cleaned);
        }
        onClose();
    }

    function handleResetPress() {
        setDraftValue('');
        onClear();
        onClose();
    }

    return (
        <Modal
            visible={mounted}
            transparent
            statusBarTranslucent
            animationType="none"
            onRequestClose={onClose}
        >
            <View style={styles.root}>
                <Animated.View
                    style={[styles.backdrop, { opacity: backdropOpacity }]}
                >
                    <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
                </Animated.View>

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardWrap}
                >
                    <Animated.View
                        style={[
                            styles.sheet,
                            {
                                backgroundColor: theme.surface,
                                borderColor: theme.border,
                                paddingBottom: Math.max(insets.bottom + 16, 22),
                                transform: [{ translateY }],
                            },
                        ]}
                    >
                        <View style={[styles.handle, { backgroundColor: theme.border }]} />

                        <View style={styles.header}>
                            <View>
                                <Text style={[styles.title, { color: theme.text }]}>
                                    Filter Quizzes
                                </Text>
                                <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                                    Pick one exact match by major, course code, or tag.
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={onClose}
                                style={[
                                    styles.closeBtn,
                                    { backgroundColor: theme.background, borderColor: theme.border },
                                ]}
                                accessibilityLabel="Close filter sheet"
                            >
                                <Ionicons name="close" size={18} color={theme.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={styles.body}
                        >
                            <View style={styles.typeRow}>
                                {SHEET_TYPES.map((item) => {
                                    const active = draftType === item.id;
                                    return (
                                        <TouchableOpacity
                                            key={item.id}
                                            activeOpacity={0.8}
                                            onPress={() => handleSwitchType(item.id)}
                                            style={[
                                                styles.typeBtn,
                                                {
                                                    backgroundColor: active
                                                        ? theme.accentSoft
                                                        : theme.background,
                                                    borderColor: active ? theme.accent : theme.border,
                                                },
                                            ]}
                                        >
                                            <Ionicons
                                                name={item.icon}
                                                size={16}
                                                color={active ? theme.accent : theme.textMuted}
                                            />
                                            <Text
                                                style={[
                                                    styles.typeLabel,
                                                    { color: active ? theme.accent : theme.text },
                                                ]}
                                            >
                                                {item.label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            <View style={styles.section}>
                                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
                                    Quick Picks
                                </Text>
                                <View style={styles.chipsWrap}>
                                    {presets.map((preset) => {
                                        const selected =
                                            draftValue.trim().toLowerCase() === preset.toLowerCase();
                                        return (
                                            <TagChip
                                                key={preset}
                                                label={draftType === 'tag' ? `#${preset}` : preset}
                                                selected={selected}
                                                onPress={() =>
                                                    setDraftValue(selected ? '' : preset)
                                                }
                                            />
                                        );
                                    })}
                                </View>
                            </View>

                            <View style={styles.section}>
                                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
                                    Or Enter Exact Value
                                </Text>
                                <TextInput
                                    value={draftValue}
                                    onChangeText={setDraftValue}
                                    placeholder={placeholder}
                                    placeholderTextColor={theme.textMuted}
                                    autoCapitalize={
                                        draftType === 'courseCode' ? 'characters' : 'none'
                                    }
                                    autoCorrect={false}
                                    returnKeyType="done"
                                    onSubmitEditing={handleApplyPress}
                                    style={[
                                        styles.input,
                                        {
                                            backgroundColor: theme.background,
                                            borderColor: theme.border,
                                            color: theme.text,
                                        },
                                    ]}
                                />
                            </View>
                        </ScrollView>

                        <View style={styles.footer}>
                            <Button
                                title="Reset"
                                variant="outline"
                                onPress={handleResetPress}
                                style={styles.resetBtn}
                            />
                            <Button
                                title="Apply Filter"
                                onPress={handleApplyPress}
                                style={styles.applyBtn}
                            />
                        </View>
                    </Animated.View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    keyboardWrap: {
        justifyContent: 'flex-end',
    },
    sheet: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 1,
        paddingHorizontal: 20,
        paddingTop: 10,
        maxHeight: '82%',
        gap: 14,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 999,
        alignSelf: 'center',
        marginBottom: 4,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 12,
    },
    title: {
        fontSize: 19,
        fontFamily: FONTS.bold,
    },
    subtitle: {
        fontSize: 12.5,
        fontFamily: FONTS.regular,
        marginTop: 2,
    },
    closeBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    body: {
        gap: 16,
        paddingBottom: 6,
    },
    typeRow: {
        flexDirection: 'row',
        gap: 8,
    },
    typeBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 11,
        borderRadius: 12,
        borderWidth: 1,
    },
    typeLabel: {
        fontSize: 13,
        fontFamily: FONTS.semibold,
    },
    section: {
        gap: 8,
    },
    sectionLabel: {
        fontSize: 12,
        fontFamily: FONTS.semibold,
    },
    chipsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 14,
        height: 46,
        fontSize: 14,
        fontFamily: FONTS.regular,
    },
    footer: {
        flexDirection: 'row',
        gap: 10,
        paddingTop: 4,
    },
    resetBtn: {
        flex: 1,
    },
    applyBtn: {
        flex: 2,
    },
});