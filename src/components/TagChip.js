import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

export default function TagChip({
    label,
    selected = false,
    onPress,
    compact = false,
    style,
}) {
    const { theme } = useTheme();

    const containerStyle = [
        styles.chip,
        compact && styles.compact,
        {
            backgroundColor: selected ? theme.accent : theme.background,
            borderColor: selected ? theme.accent : theme.border,
        },
        style,
    ];

    const textStyle = [
        styles.text,
        compact && styles.compactText,
        { color: selected ? theme.accentText : theme.text },
    ];

    if (!onPress) {
        return (
            <View style={containerStyle}>
                <Text style={textStyle}>{label}</Text>
            </View>
        );
    }

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.75}
            style={containerStyle}
        >
            <Text style={textStyle}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 999,
        borderWidth: 1,
        alignSelf: 'flex-start',
    },
    compact: {
        paddingHorizontal: 9,
        paddingVertical: 4,
    },
    text: {
        fontSize: 13,
        fontWeight: '600',
    },
    compactText: {
        fontSize: 11,
    },
});