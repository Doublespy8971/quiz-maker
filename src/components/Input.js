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

    const borderWidth = error || focused ? 1.5 : 1;

    return (
        <View style={[styles.wrapper, style]}>
            {label ? (
                <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
            ) : null}

            <View
                style={[
                    styles.inputRow,
                    {
                        backgroundColor: theme.background,
                        borderColor,
                        borderWidth,
                    },
                ]}
            >
                <TextInput
                    placeholderTextColor={theme.textMuted}
                    selectionColor={theme.accent}
                    secureTextEntry={secureTextEntry ? hidden : false}
                    style={[styles.input, { color: theme.text }, inputStyle]}
                    onFocus={(event) => {
                        setFocused(true);
                        if (onFocus) onFocus(event);
                    }}
                    onBlur={(event) => {
                        setFocused(false);
                        if (onBlur) onBlur(event);
                    }}
                    {...props}
                />

                {secureTextEntry ? (
                    <TouchableOpacity
                        onPress={() => setHidden((prev) => !prev)}
                        style={styles.eyeButton}
                        accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
                    >
                        <Ionicons
                            name={hidden ? 'eye-outline' : 'eye-off-outline'}
                            size={20}
                            color={theme.textMuted}
                        />
                    </TouchableOpacity>
                ) : null}
            </View>

            {error ? (
                <View style={styles.errorRow}>
                    <Ionicons
                        name="alert-circle-outline"
                        size={14}
                        color={theme.danger}
                    />
                    <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>
                </View>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        gap: 6,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 10,
        minHeight: 48,
        paddingHorizontal: 12,
    },
    input: {
        flex: 1,
        fontSize: 15,
        paddingVertical: 10,
    },
    eyeButton: {
        paddingLeft: 8,
        paddingVertical: 4,
    },
    errorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    error: {
        flex: 1,
        fontSize: 12,
        fontWeight: '600',
    },
});