import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function StarRating({
    value = 0,
    onChange,
    size = 32,
    disabled = false,
}) {
    const { theme } = useTheme();
    const stars = [1, 2, 3, 4, 5];

    return (
        <View style={styles.row}>
            {stars.map((star) => {
                const filled = star <= value;
                return (
                    <TouchableOpacity
                        key={star}
                        disabled={disabled || !onChange}
                        onPress={() => onChange && onChange(star)}
                        activeOpacity={0.7}
                        style={styles.starButton}
                        accessibilityLabel={`Rate ${star} out of 5 stars`}
                    >
                        <Ionicons
                            name={filled ? 'star' : 'star-outline'}
                            size={size}
                            color={filled ? theme.warning : theme.border}
                        />
                    </TouchableOpacity>
                );
            })}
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