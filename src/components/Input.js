import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { hapticSelection } from '../utils/haptics';
import { FONTS } from '../utils/typography';

export default function Input({
    label,
    error,
    secureTextEntry = false,
    style,
    inputStyle,
    onFocus,
    onBlur,
    ...props
}) {
    const { theme } = useTheme();
    const [hidden, setHidden] = useState(secureTextEntry);
    const [focused, setFocused] = useState(false);

    const borderColor = error
        ? theme.danger
        : focused
            ? theme.accent
            : theme.border;

    return (
        <View style={[styles.wrapper, style]}>
            {label ? (
                <Text
                    style={[
                        styles.label,
                        { color: focused && !error ? theme.accent : theme.text },
                    ]}
                >
                    {label}
                </Text>
            ) : null}

            <View
                style={[
                    styles.inputRow,
                    {
                        backgroundColor: theme.surface,
                        borderColor,
                        borderWidth: focused || error ? 1.5 : 1,
                    },
                ]}
            >
                <TextInput
                    placeholderTextColor={theme.textMuted}
                    secureTextEntry={secureTextEntry ? hidden : false}
                    onFocus={(e) => {
                        setFocused(true);
                        if (onFocus) onFocus(e);
                    }}
                    onBlur={(e) => {
                        setFocused(false);
                        if (onBlur) onBlur(e);
                    }}
                    style={[styles.input, { color: theme.text }, inputStyle]}
                    {...props}
                />

                {secureTextEntry ? (
                    <TouchableOpacity
                        onPress={() => {
                            hapticSelection();
                            setHidden((prev) => !prev);
                        }}
                        style={styles.eyeButton}
                        accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
                    >
                        <Ionicons
                            name={hidden ? 'eye-outline' : 'eye-off-outline'}
                            size={20}
                            color={focused ? theme.accent : theme.textMuted}
                        />
                    </TouchableOpacity>
                ) : null}
            </View>

            {error ? (
                <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        gap: 6,
    },
    label: {
        fontSize: 13.5,
        fontFamily: FONTS.semibold,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        minHeight: 50,
        paddingHorizontal: 14,
    },
    input: {
        flex: 1,
        fontSize: 15,
        fontFamily: FONTS.regular,
        paddingVertical: 11,
    },
    eyeButton: {
        paddingLeft: 10,
        paddingVertical: 4,
    },
    error: {
        fontSize: 12,
        fontFamily: FONTS.medium,
    },
});