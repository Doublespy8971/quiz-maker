import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { FONTS } from '../utils/typography';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function ScoreRing({
    percentage = 0,
    score = 0,
    totalQuestions = 0,
    size = 168,
    strokeWidth = 12,
}) {
    const { theme } = useTheme();
    const clamped = Math.max(0, Math.min(100, Math.round(Number(percentage) || 0)));

    const animValue = useRef(new Animated.Value(0)).current;
    const [displayPercent, setDisplayPercent] = useState(0);

    const center = size / 2;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    const ringColor =
        clamped >= 70
            ? theme.success
            : clamped >= 40
                ? theme.warning
                : theme.danger;

    useEffect(() => {
        animValue.setValue(0);
        setDisplayPercent(0);

        const listenerId = animValue.addListener(({ value }) => {
            setDisplayPercent(Math.round(value));
        });

        Animated.timing(animValue, {
            toValue: clamped,
            duration: clamped === 0 ? 1 : 850,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: false, // Required for SVG strokeDashoffset prop
        }).start();

        return () => {
            animValue.removeListener(listenerId);
        };
    }, [animValue, clamped]);

    const strokeDashoffset = animValue.interpolate({
        inputRange: [0, 100],
        outputRange: [circumference, 0],
    });

    return (
        <View style={[styles.wrap, { width: size, height: size }]}>
            <Svg width={size} height={size}>
                <G rotation="-90" origin={`${center}, ${center}`}>
                    <Circle
                        cx={center}
                        cy={center}
                        r={radius}
                        stroke={theme.border}
                        strokeWidth={strokeWidth}
                        fill="transparent"
                    />
                    {clamped > 0 ? (
                        <AnimatedCircle
                            cx={center}
                            cy={center}
                            r={radius}
                            stroke={ringColor}
                            strokeWidth={strokeWidth}
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            fill="transparent"
                        />
                    ) : null}
                </G>
            </Svg>

            <View style={styles.centerLabel}>
                <Text style={[styles.percentText, { color: ringColor }]}>
                    {displayPercent}%
                </Text>
                <Text style={[styles.ratioText, { color: theme.textMuted }]}>
                    {score} / {totalQuestions} correct
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    centerLabel: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
    },
    percentText: {
        fontSize: 38,
        fontFamily: FONTS.extrabold,
        fontVariant: ['tabular-nums'],
    },
    ratioText: {
        fontSize: 12.5,
        fontFamily: FONTS.semibold,
        fontVariant: ['tabular-nums'],
    },
});