import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import Button from './Button';
import { FONTS } from '../utils/typography';

export default function EmptyState({
    icon = 'sparkles-outline',
    title,
    subtitle,
    actionLabel,
    onAction,
}) {
    const { theme } = useTheme();

    return (
        <View style={styles.container}>
            <View
                style={[
                    styles.iconCircle,
                    { backgroundColor: theme.accentSoft, borderColor: theme.border },
                ]}
            >
                <Ionicons name={icon} size={30} color={theme.accent} />
            </View>

            <Text style={[styles.title, { color: theme.text }]}>{title}</Text>

            {subtitle ? (
                <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                    {subtitle}
                </Text>
            ) : null}

            {actionLabel && onAction ? (
                <Button
                    title={actionLabel}
                    variant="outline"
                    onPress={onAction}
                    style={styles.button}
                />
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 48,
        paddingHorizontal: 24,
        gap: 10,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    title: {
        fontSize: 18,
        fontFamily: FONTS.bold,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        fontFamily: FONTS.regular,
        textAlign: 'center',
        lineHeight: 20,
    },
    button: {
        marginTop: 8,
        minWidth: 160,
    },
});