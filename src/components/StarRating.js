import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { hapticSelection } from '../utils/haptics';

function AnimatedStar({ star, filled, size, disabled, onSelect, theme }) {
    const scale = useRef(new Animated.Value(1)).current;

    function handlePress() {
        hapticSelection();
        Animated.sequence([
            Animated.timing(scale, {
                toValue: 1.32,
                duration: 90,
                useNativeDriver: true,
            }),
            Animated.spring(scale, {
                toValue: 1,
                useNativeDriver: true,
                speed: 28,
                bounciness: 10,
            }),
        ]).start();

        if (onSelect) onSelect(star);
    }

    return (
        <Pressable
            disabled={disabled || !onSelect}
            onPress={handlePress}
            style={styles.starButton}
            accessibilityLabel={`Rate ${star} out of 5 stars`}
        >
            <Animated.View style={{ transform: [{ scale }] }}>
                <Ionicons
                    name={filled ? 'star' : 'star-outline'}
                    size={size}
                    color={filled ? theme.warning : theme.border}
                />
            </Animated.View>
        </Pressable>
    );
}

export default function StarRating({
    value = 0,
    onChange,
    size = 34,
    disabled = false,
}) {
    const { theme } = useTheme();
    const stars = [1, 2, 3, 4, 5];

    return (
        <View style={styles.row}>
            {stars.map((star) => (
                <AnimatedStar
                    key={star}
                    star={star}
                    filled={star <= value}
                    size={size}
                    disabled={disabled}
                    onSelect={onChange}
                    theme={theme}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    starButton: {
        padding: 4,
    },
});