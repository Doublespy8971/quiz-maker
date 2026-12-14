import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Button from './Button';
import { hapticLight, hapticWarning } from '../utils/haptics';
import { FONTS } from '../utils/typography';

export default function ConfirmModal({
    visible,
    title,
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'danger',
    icon = 'alert-circle-outline',
    loading = false,
    onConfirm,
    onCancel,
}) {
    const { theme } = useTheme();
    const [mounted, setMounted] = useState(visible);

    const backdropOpacity = useRef(new Animated.Value(0)).current;
    const cardOpacity = useRef(new Animated.Value(0)).current;
    const cardScale = useRef(new Animated.Value(0.88)).current;
    const cardTranslateY = useRef(new Animated.Value(20)).current;

    useEffect(() => {
        if (visible) {
            setMounted(true);
            if (variant === 'danger') {
                hapticWarning();
            } else {
                hapticLight();
            }

            backdropOpacity.setValue(0);
            cardOpacity.setValue(0);
            cardScale.setValue(0.88);
            cardTranslateY.setValue(20);

            Animated.parallel([
                Animated.timing(backdropOpacity, {
                    toValue: 1,
                    duration: 180,
                    useNativeDriver: true,
                }),
                Animated.timing(cardOpacity, {
                    toValue: 1,
                    duration: 160,
                    useNativeDriver: true,
                }),
                Animated.spring(cardScale, {
                    toValue: 1,
                    speed: 28,
                    bounciness: 7,
                    useNativeDriver: true,
                }),
                Animated.spring(cardTranslateY, {
                    toValue: 0,
                    speed: 28,
                    bounciness: 7,
                    useNativeDriver: true,
                }),
            ]).start();
        } else if (mounted) {
            Animated.parallel([
                Animated.timing(backdropOpacity, {
                    toValue: 0,
                    duration: 150,
                    useNativeDriver: true,
                }),
                Animated.timing(cardOpacity, {
                    toValue: 0,
                    duration: 130,
                    useNativeDriver: true,
                }),
                Animated.timing(cardScale, {
                    toValue: 0.92,
                    duration: 150,
                    useNativeDriver: true,
                }),
                Animated.timing(cardTranslateY, {
                    toValue: 14,
                    duration: 150,
                    useNativeDriver: true,
                }),
            ]).start(({ finished }) => {
                if (finished) setMounted(false);
            });
        }
    }, [
        visible,
        mounted,
        variant,
        backdropOpacity,
        cardOpacity,
        cardScale,
        cardTranslateY,
    ]);

    if (!mounted) return null;

    const isDanger = variant === 'danger';
    const iconColor = isDanger ? theme.danger : theme.accent;
    const iconBg = isDanger ? theme.dangerSoft : theme.accentSoft;

    function handleDismiss() {
        if (!loading && onCancel) {
            onCancel();
        }
    }

    return (
        <Modal
            visible={mounted}
            transparent
            statusBarTranslucent
            animationType="none"
            onRequestClose={handleDismiss}
        >
            <View style={styles.root}>
                <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
                    <Pressable
                        style={StyleSheet.absoluteFill}
                        onPress={handleDismiss}
                        accessibilityLabel="Close dialog"
                    />
                </Animated.View>

                <Animated.View
                    style={[
                        styles.card,
                        {
                            backgroundColor: theme.surface,
                            borderColor: theme.border,
                            opacity: cardOpacity,
                            transform: [{ scale: cardScale }, { translateY: cardTranslateY }],
                        },
                        !theme.isDark && styles.lightShadow,
                    ]}
                >
                    <View
                        style={[
                            styles.iconCircle,
                            {
                                backgroundColor: iconBg,
                                borderColor: isDanger ? theme.danger : theme.accent,
                            },
                        ]}
                    >
                        <Ionicons name={icon} size={28} color={iconColor} />
                    </View>

                    <Text style={[styles.title, { color: theme.text }]}>{title}</Text>

                    {message ? (
                        <Text style={[styles.message, { color: theme.textMuted }]}>
                            {message}
                        </Text>
                    ) : null}

                    <View style={styles.actions}>
                        <Button
                            title={cancelLabel}
                            variant="outline"
                            disabled={loading}
                            onPress={handleDismiss}
                            style={styles.btn}
                        />
                        <Button
                            title={confirmLabel}
                            variant={isDanger ? 'danger' : 'primary'}
                            loading={loading}
                            onPress={onConfirm}
                            style={styles.btn}
                        />
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.58)',
    },
    card: {
        width: '100%',
        maxWidth: 360,
        borderRadius: 22,
        borderWidth: 1,
        padding: 22,
        alignItems: 'center',
        gap: 10,
    },
    lightShadow: Platform.select({
        ios: {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.16,
            shadowRadius: 20,
        },
        android: {
            elevation: 10,
        },
        default: {},
    }),
    iconCircle: {
        width: 58,
        height: 58,
        borderRadius: 29,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    title: {
        fontSize: 19,
        fontFamily: FONTS.bold,
        textAlign: 'center',
    },
    message: {
        fontSize: 13.5,
        fontFamily: FONTS.regular,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 8,
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
        marginTop: 4,
    },
    btn: {
        flex: 1,
    },
});