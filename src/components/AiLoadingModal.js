import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    Easing,
    Modal,
    Platform,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { FONTS } from '../utils/typography';

export default function AiLoadingModal({
    visible,
    questionCount = 10,
    hasAttachments = false,
}) {
    const { theme } = useTheme();
    const [stepIndex, setStepIndex] = useState(0);

    const ring1 = useRef(new Animated.Value(0)).current;
    const ring2 = useRef(new Animated.Value(0)).current;
    const iconPulse = useRef(new Animated.Value(1)).current;
    const textFade = useRef(new Animated.Value(1)).current;

    const steps = useMemo(
        () => [
            hasAttachments
                ? 'Scanning your attached notes and files...'
                : 'Analyzing your topic and settings...',
            `Drafting ${questionCount} multiple-choice questions...`,
            'Checking answer keys and distractors...',
            'Polishing your editable quiz draft...',
        ],
        [hasAttachments, questionCount]
    );

    useEffect(() => {
        if (!visible) {
            setStepIndex(0);
            textFade.setValue(1);
            return;
        }

        let isActive = true;
        ring1.setValue(0);
        ring2.setValue(0);
        iconPulse.setValue(1);

        const loop1 = Animated.loop(
            Animated.timing(ring1, {
                toValue: 1,
                duration: 1800,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            })
        );

        const loop2 = Animated.loop(
            Animated.timing(ring2, {
                toValue: 1,
                duration: 1800,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
            })
        );

        const breatheLoop = Animated.loop(
            Animated.sequence([
                Animated.timing(iconPulse, {
                    toValue: 1.08,
                    duration: 900,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(iconPulse, {
                    toValue: 1,
                    duration: 900,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        );

        loop1.start();
        breatheLoop.start();

        const ring2Timer = setTimeout(() => {
            if (isActive) loop2.start();
        }, 900);

        const stepInterval = setInterval(() => {
            Animated.timing(textFade, {
                toValue: 0,
                duration: 160,
                useNativeDriver: true,
            }).start(({ finished }) => {
                if (!finished || !isActive) return;
                setStepIndex((prev) => (prev + 1) % steps.length);
                Animated.timing(textFade, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }).start();
            });
        }, 2200);

        return () => {
            isActive = false;
            clearTimeout(ring2Timer);
            clearInterval(stepInterval);
            loop1.stop();
            loop2.stop();
            breatheLoop.stop();
        };
    }, [visible, steps.length, ring1, ring2, iconPulse, textFade]);

    if (!visible) return null;

    const ring1Style = {
        opacity: ring1.interpolate({
            inputRange: [0, 0.7, 1],
            outputRange: [0.55, 0.15, 0],
        }),
        transform: [
            {
                scale: ring1.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.95, 2.05],
                }),
            },
        ],
    };

    const ring2Style = {
        opacity: ring2.interpolate({
            inputRange: [0, 0.7, 1],
            outputRange: [0.55, 0.15, 0],
        }),
        transform: [
            {
                scale: ring2.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.95, 2.05],
                }),
            },
        ],
    };

    return (
        <Modal
            visible={visible}
            transparent
            statusBarTranslucent
            animationType="fade"
            onRequestClose={() => { }}
        >
            <View style={styles.overlay}>
                <View
                    style={[
                        styles.card,
                        { backgroundColor: theme.surface, borderColor: theme.border },
                        !theme.isDark && styles.lightShadow,
                    ]}
                >
                    <View style={styles.radarWrap}>
                        <Animated.View
                            style={[
                                styles.ring,
                                { borderColor: theme.accent },
                                ring1Style,
                            ]}
                        />
                        <Animated.View
                            style={[
                                styles.ring,
                                { borderColor: theme.accent },
                                ring2Style,
                            ]}
                        />
                        <Animated.View
                            style={[
                                styles.iconCore,
                                {
                                    backgroundColor: theme.accentSoft,
                                    borderColor: theme.accent,
                                    transform: [{ scale: iconPulse }],
                                },
                            ]}
                        >
                            <Ionicons name="sparkles" size={28} color={theme.accent} />
                        </Animated.View>
                    </View>

                    <Text style={[styles.title, { color: theme.text }]}>
                        Generating Quiz
                    </Text>

                    <Animated.Text
                        style={[
                            styles.stepText,
                            { color: theme.textMuted, opacity: textFade },
                        ]}
                    >
                        {steps[stepIndex]}
                    </Animated.Text>

                    <View style={styles.dotsRow}>
                        {steps.map((_, idx) => {
                            const active = idx === stepIndex;
                            return (
                                <View
                                    key={idx}
                                    style={[
                                        styles.dot,
                                        active && styles.dotActive,
                                        {
                                            backgroundColor: active ? theme.accent : theme.border,
                                        },
                                    ]}
                                />
                            );
                        })}
                    </View>

                    <Text style={[styles.footerHint, { color: theme.textMuted }]}>
                        This usually takes 5–10 seconds
                    </Text>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.62)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 28,
    },
    card: {
        width: '100%',
        maxWidth: 330,
        borderRadius: 24,
        borderWidth: 1,
        paddingVertical: 30,
        paddingHorizontal: 22,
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
    radarWrap: {
        width: 96,
        height: 96,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    ring: {
        position: 'absolute',
        width: 64,
        height: 64,
        borderRadius: 32,
        borderWidth: 2,
    },
    iconCore: {
        width: 64,
        height: 64,
        borderRadius: 32,
        borderWidth: 1.5,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 19,
        fontFamily: FONTS.bold,
    },
    stepText: {
        fontSize: 13.5,
        fontFamily: FONTS.medium,
        textAlign: 'center',
        minHeight: 38,
        lineHeight: 19,
    },
    dotsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 2,
    },
    dot: {
        width: 7,
        height: 7,
        borderRadius: 4,
    },
    dotActive: {
        width: 20,
        borderRadius: 4,
    },
    footerHint: {
        fontSize: 11.5,
        fontFamily: FONTS.regular,
        marginTop: 4,
    },
});