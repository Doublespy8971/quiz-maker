import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import Card from './Card';

export function SkeletonList({ count = 4 }) {
    const { theme } = useTheme();
    const opacity = useRef(new Animated.Value(0.35)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 0.85,
                    duration: 700,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.35,
                    duration: 700,
                    useNativeDriver: true,
                }),
            ])
        );

        loop.start();
        return () => loop.stop();
    }, [opacity]);

    const barStyle = {
        backgroundColor: theme.border,
        opacity,
    };

    return (
        <View style={styles.list}>
            {Array.from({ length: count }).map((_, index) => (
                <Card key={index} style={styles.card}>
                    <Animated.View style={[styles.barSm, barStyle]} />
                    <Animated.View style={[styles.barLg, barStyle]} />
                    <Animated.View style={[styles.barMd, barStyle]} />
                    <View style={styles.chipRow}>
                        <Animated.View style={[styles.chip, barStyle]} />
                        <Animated.View style={[styles.chip, barStyle]} />
                        <Animated.View style={[styles.chip, barStyle]} />
                    </View>
                    <View style={[styles.footer, { borderTopColor: theme.border }]}>
                        <Animated.View style={[styles.barFooterLeft, barStyle]} />
                        <Animated.View style={[styles.barFooterRight, barStyle]} />
                    </View>
                </Card>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    list: {
        padding: 16,
        gap: 12,
    },
    card: {
        gap: 10,
    },
    barSm: {
        height: 12,
        width: '45%',
        borderRadius: 6,
    },
    barLg: {
        height: 18,
        width: '88%',
        borderRadius: 6,
    },
    barMd: {
        height: 13,
        width: '72%',
        borderRadius: 6,
    },
    chipRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 2,
    },
    chip: {
        height: 24,
        width: 68,
        borderRadius: 999,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        paddingTop: 10,
        marginTop: 2,
    },
    barFooterLeft: {
        height: 12,
        width: '30%',
        borderRadius: 6,
    },
    barFooterRight: {
        height: 12,
        width: '36%',
        borderRadius: 6,
    },
});