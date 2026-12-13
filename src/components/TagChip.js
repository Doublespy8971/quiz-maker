import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import PressableScale from './PressableScale';
import { hapticSelection } from '../utils/haptics';
import { FONTS } from '../utils/typography';

export default function TagChip({
    label,
    selected = false,
    onPress,
    compact = false,
    style,
}) {
    const { theme } = useTheme();

    const chipStyle = [
        styles.chip,
        compact && styles.compact,
        {
            backgroundColor: selected ? theme.accent : theme.background,
            borderColor: selected ? theme.accent : theme.border,
        },
    ];

    const textStyle = [
        styles.text,
        compact && styles.compactText,
        { color: selected ? theme.accentText : theme.text },
    ];

    if (!onPress) {
        return (
            <View style={[chipStyle, style]}>
                <Text style={textStyle}>{label}</Text>
            </View>
        );
    }

    return (
        <PressableScale
            activeScale={0.93}
            style={style}
            contentStyle={chipStyle}
            onPress={() => {
                hapticSelection();
                onPress();
            }}
        >
            <Text style={textStyle}>{label}</Text>
        </PressableScale>
    );
}

const styles = StyleSheet.create({
    chip: {
        paddingHorizontal: 13,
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
        fontFamily: FONTS.semibold,
    },
    compactText: {
        fontSize: 11,
        fontFamily: FONTS.medium,
    },
});