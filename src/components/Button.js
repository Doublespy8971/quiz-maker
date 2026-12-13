import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getReadableTextColor } from '../utils/colorUtils';

export default function Button({
    title,
    onPress,
    variant = 'primary',
    loading = false,
    disabled = false,
    style,
}) {
    const { theme } = useTheme();
    const isDisabled = disabled || loading;

    const dangerText =
        theme.dangerText || getReadableTextColor(theme.danger);

    const palette = {
        primary: {
            bg: theme.accent,
            border: theme.accent,
            text: theme.accentText,
            underline: false,
        },
        outline: {
            bg: 'transparent',
            border: theme.border,
            text: theme.text,
            underline: false,
        },
        danger: {
            bg: theme.danger,
            border: theme.danger,
            text: dangerText,
            underline: false,
        },
        ghost: {
            bg: 'transparent',
            border: 'transparent',
            text: theme.accent,
            underline: true,
        },
    }[variant] || {
        bg: theme.accent,
        border: theme.accent,
        text: theme.accentText,
        underline: false,
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.75}
            style={[
                styles.button,
                {
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    opacity: isDisabled ? 0.55 : 1,
                },
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator size="small" color={palette.text} />
            ) : (
                <Text
                    style={[
                        styles.label,
                        {
                            color: palette.text,
                            textDecorationLine: palette.underline ? 'underline' : 'none',
                        },
                    ]}
                >
                    {title}
                </Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        minHeight: 48,
        borderRadius: 10,
        borderWidth: 1,
        paddingHorizontal: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
    },
});