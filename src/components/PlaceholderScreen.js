import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { app } from '../config/firebase';

export default function PlaceholderScreen({ title, subtitle }) {
    const { theme, themeId, setTheme, availableThemes } = useTheme();
    const projectId = app?.options?.projectId || 'Not configured (.env missing)';

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View
                style={[
                    styles.card,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
            >
                <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
                {subtitle ? (
                    <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                        {subtitle}
                    </Text>
                ) : null}

                <Text style={[styles.meta, { color: theme.textMuted }]}>
                    Firebase Project: {projectId}
                </Text>
                <Text style={[styles.meta, { color: theme.textMuted }]}>
                    Active Theme: {theme.label}
                </Text>

                <View style={styles.themeRow}>
                    {availableThemes.map((item) => {
                        const active = item.id === themeId;
                        return (
                            <TouchableOpacity
                                key={item.id}
                                onPress={() => setTheme(item.id)}
                                style={[
                                    styles.themeButton,
                                    {
                                        backgroundColor: active ? theme.accent : theme.background,
                                        borderColor: active ? theme.accent : theme.border,
                                    },
                                ]}
                            >
                                <Text
                                    style={{
                                        color: active ? theme.accentText : theme.text,
                                        fontWeight: '600',
                                        fontSize: 12,
                                    }}
                                >
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
    },
    card: {
        padding: 20,
        borderRadius: 12,
        borderWidth: 1,
        gap: 10,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
    },
    subtitle: {
        fontSize: 14,
    },
    meta: {
        fontSize: 13,
    },
    themeRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 8,
    },
    themeButton: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
    },
});