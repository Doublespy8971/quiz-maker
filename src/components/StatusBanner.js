import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const ICON_MAP = {
    danger: 'alert-circle-outline',
    warning: 'warning-outline',
    success: 'checkmark-circle-outline',
    info: 'information-circle-outline',
};

export default function StatusBanner({ type = 'danger', message, style }) {
    const { theme } = useTheme();

    if (!message) return null;

    const colorMap = {
        danger: theme.danger,
        warning: theme.warning,
        success: theme.success,
        info: theme.accent,
    };

    const tone = colorMap[type] || theme.danger;
    const iconName = ICON_MAP[type] || ICON_MAP.danger;

    return (
        <View
            style={[
                styles.banner,
                {
                    borderColor: tone,
                    backgroundColor: theme.background,
                },
                style,
            ]}
        >
            <Ionicons name={iconName} size={18} color={tone} style={styles.icon} />
            <Text style={[styles.text, { color: tone }]}>{message}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    banner: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        borderWidth: 1.5,
        borderRadius: 10,
        padding: 12,
    },
    icon: {
        marginTop: 1,
    },
    text: {
        flex: 1,
        fontSize: 13,
        fontWeight: '500',
        lineHeight: 18,
    },
});