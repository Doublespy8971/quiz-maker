import React, { useEffect, useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import TagChip from '../../components/TagChip';
import PressableScale from '../../components/PressableScale';
import ConfirmModal from '../../components/ConfirmModal';
import {
    AI_PROVIDERS,
    clearAiKey,
    getAiConfig,
    saveAiConfig,
} from '../../services/aiService';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { hapticSelection } from '../../utils/haptics';
import { FONTS } from '../../utils/typography';

export default function SettingsScreen() {
    const { user, logout } = useAuth();
    const { theme, themeId, setTheme, availableThemes } = useTheme();
    const { showToast } = useToast();

    const [provider, setProvider] = useState('gemini');
    const [hasSavedKey, setHasSavedKey] = useState(false);
    const [keyEnding, setKeyEnding] = useState('');
    const [apiKeyInput, setApiKeyInput] = useState('');
    const [savingKey, setSavingKey] = useState(false);
    const [removingKey, setRemovingKey] = useState(false);
    const [signingOut, setSigningOut] = useState(false);

    const [showRemoveKeyModal, setShowRemoveKeyModal] = useState(false);
    const [showSignOutModal, setShowSignOutModal] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadAiSettings() {
            try {
                const config = await getAiConfig();
                if (!active) return;
                setProvider(config.provider);
                setHasSavedKey(Boolean(config.apiKey));
                setKeyEnding(
                    config.apiKey.length >= 4 ? config.apiKey.slice(-4) : ''
                );
            } catch (error) {
                console.warn('[Settings] Failed to read SecureStore:', error);
            }
        }

        loadAiSettings();
        return () => {
            active = false;
        };
    }, []);

    async function handleProviderChange(nextProvider) {
        setProvider(nextProvider);
        if (hasSavedKey) {
            const current = await getAiConfig();
            if (current.apiKey) {
                await saveAiConfig({ apiKey: current.apiKey, provider: nextProvider });
                showToast(
                    `Switched provider to ${nextProvider === 'openai' ? 'OpenAI' : 'Google Gemini'
                    }`,
                    'info'
                );
            }
        }
    }

    async function handleSaveKey() {
        const trimmed = apiKeyInput.trim();
        if (!trimmed) return;

        setSavingKey(true);
        try {
            await saveAiConfig({ apiKey: trimmed, provider });
            setHasSavedKey(true);
            setKeyEnding(trimmed.length >= 4 ? trimmed.slice(-4) : '');
            setApiKeyInput('');
            showToast('API key saved securely on this device', 'success');
        } catch (error) {
            showToast(error.message || 'Could not save API key.', 'error');
        } finally {
            setSavingKey(false);
        }
    }

    async function handleConfirmRemoveKey() {
        setRemovingKey(true);
        try {
            await clearAiKey();
            setHasSavedKey(false);
            setKeyEnding('');
            setShowRemoveKeyModal(false);
            showToast('API key removed from this device', 'info');
        } catch (error) {
            setShowRemoveKeyModal(false);
            showToast(error.message || 'Could not remove API key.', 'error');
        } finally {
            setRemovingKey(false);
        }
    }

    async function handleConfirmSignOut() {
        setSigningOut(true);
        try {
            await logout();
            setShowSignOutModal(false);
        } catch (error) {
            setShowSignOutModal(false);
            showToast(getFirebaseErrorMessage(error), 'error');
            setSigningOut(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={[styles.flex, { backgroundColor: theme.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Card style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                        Appearance
                    </Text>
                    <Text style={[styles.hint, { color: theme.textMuted }]}>
                        Choose a color scheme. Your preference is saved locally on this
                        device.
                    </Text>

                    <View style={styles.themeList}>
                        {availableThemes.map((item) => {
                            const selected = item.id === themeId;
                            return (
                                <PressableScale
                                    key={item.id}
                                    activeScale={0.97}
                                    onPress={() => {
                                        hapticSelection();
                                        setTheme(item.id);
                                    }}
                                    contentStyle={[
                                        styles.themeRow,
                                        {
                                            backgroundColor: selected
                                                ? theme.accentSoft
                                                : theme.background,
                                            borderColor: selected ? theme.accent : theme.border,
                                            borderWidth: selected ? 1.5 : 1,
                                        },
                                    ]}
                                >
                                    <View style={styles.themeLeft}>
                                        <View style={styles.swatches}>
                                            <View
                                                style={[
                                                    styles.swatch,
                                                    {
                                                        backgroundColor: item.background,
                                                        borderColor: item.border,
                                                    },
                                                ]}
                                            />
                                            <View
                                                style={[
                                                    styles.swatch,
                                                    {
                                                        backgroundColor: item.surface,
                                                        borderColor: item.border,
                                                    },
                                                ]}
                                            />
                                            <View
                                                style={[
                                                    styles.swatch,
                                                    {
                                                        backgroundColor: item.accent,
                                                        borderColor: item.border,
                                                    },
                                                ]}
                                            />
                                        </View>
                                        <Text style={[styles.themeLabel, { color: theme.text }]}>
                                            {item.label}
                                        </Text>
                                    </View>

                                    {selected ? (
                                        <Ionicons
                                            name="checkmark-circle"
                                            size={20}
                                            color={theme.accent}
                                        />
                                    ) : null}
                                </PressableScale>
                            );
                        })}
                    </View>
                </Card>

                <Card style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                        AI Quiz Generator (BYOK)
                    </Text>
                    <Text style={[styles.hint, { color: theme.textMuted }]}>
                        Your API key is stored encrypted on-device with Expo SecureStore and
                        is never sent to Firebase.
                    </Text>

                    <View style={styles.chipsRow}>
                        {AI_PROVIDERS.map((item) => (
                            <TagChip
                                key={item.id}
                                label={item.label}
                                selected={provider === item.id}
                                onPress={() => handleProviderChange(item.id)}
                            />
                        ))}
                    </View>

                    <Text
                        style={[
                            styles.keyBadge,
                            { color: hasSavedKey ? theme.success : theme.textMuted },
                        ]}
                    >
                        {hasSavedKey
                            ? `Status: Key saved${keyEnding ? ` (ending in ...${keyEnding})` : ''}`
                            : 'Status: No API key saved'}
                    </Text>

                    <Input
                        label={hasSavedKey ? 'Replace API Key' : 'Enter API Key'}
                        value={apiKeyInput}
                        onChangeText={setApiKeyInput}
                        placeholder={provider === 'openai' ? 'sk-...' : 'AIza...'}
                        secureTextEntry
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <View style={styles.keyActions}>
                        <Button
                            title={hasSavedKey ? 'Update Key' : 'Save Key'}
                            onPress={handleSaveKey}
                            loading={savingKey}
                            disabled={!apiKeyInput.trim()}
                            style={styles.flexBtn}
                        />
                        {hasSavedKey ? (
                            <Button
                                title="Remove Key"
                                variant="outline"
                                onPress={() => setShowRemoveKeyModal(true)}
                                style={styles.flexBtn}
                            />
                        ) : null}
                    </View>
                </Card>

                <Card style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>
                        Account
                    </Text>
                    <Text style={[styles.hint, { color: theme.textMuted }]}>
                        Signed in as {user?.email}
                    </Text>
                    <Button
                        title="Sign Out"
                        variant="danger"
                        onPress={() => setShowSignOutModal(true)}
                    />
                </Card>
            </ScrollView>

            <ConfirmModal
                visible={showRemoveKeyModal}
                title="Remove AI API Key?"
                message="Your saved key will be deleted from this device. You can add it again anytime."
                confirmLabel="Remove"
                cancelLabel="Cancel"
                variant="danger"
                icon="key-outline"
                loading={removingKey}
                onCancel={() => {
                    if (!removingKey) setShowRemoveKeyModal(false);
                }}
                onConfirm={handleConfirmRemoveKey}
            />

            <ConfirmModal
                visible={showSignOutModal}
                title="Sign Out?"
                message="You will need to sign in again to take, create, or manage quizzes."
                confirmLabel="Sign Out"
                cancelLabel="Cancel"
                variant="danger"
                icon="log-out-outline"
                loading={signingOut}
                onCancel={() => {
                    if (!signingOut) setShowSignOutModal(false);
                }}
                onConfirm={handleConfirmSignOut}
            />
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    container: {
        padding: 16,
        gap: 16,
        paddingBottom: 36,
    },
    card: {
        gap: 12,
    },
    sectionTitle: {
        fontSize: 17,
        fontFamily: FONTS.bold,
    },
    hint: {
        fontSize: 13,
        fontFamily: FONTS.regular,
        lineHeight: 19,
    },
    themeList: {
        gap: 8,
    },
    themeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 12,
    },
    themeLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    swatches: {
        flexDirection: 'row',
        gap: 4,
    },
    swatch: {
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 1,
    },
    themeLabel: {
        fontSize: 15,
        fontFamily: FONTS.semibold,
    },
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    keyBadge: {
        fontSize: 13,
        fontFamily: FONTS.semibold,
    },
    keyActions: {
        flexDirection: 'row',
        gap: 10,
    },
    flexBtn: {
        flex: 1,
    },
});