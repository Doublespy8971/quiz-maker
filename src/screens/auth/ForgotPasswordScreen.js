import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { validateEmail } from '../../utils/validators';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { FONTS } from '../../utils/typography';

export default function ForgotPasswordScreen({ navigation }) {
    const { sendPasswordReset } = useAuth();
    const { theme } = useTheme();
    const { showToast } = useToast();
    const insets = useSafeAreaInsets();

    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState(null);
    const [formError, setFormError] = useState('');
    const [sentTo, setSentTo] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleReset() {
        setFormError('');
        setSentTo('');

        const error = validateEmail(email);
        setEmailError(error);
        if (error) return;

        setSubmitting(true);
        try {
            const cleanEmail = email.trim().toLowerCase();
            await sendPasswordReset(cleanEmail);
            setSentTo(cleanEmail);
            showToast('Password reset link sent', 'success');
        } catch (err) {
            setFormError(getFirebaseErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <KeyboardAvoidingView
            style={[styles.flex, { backgroundColor: theme.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={[
                    styles.container,
                    { paddingBottom: Math.max(insets.bottom + 24, 32) },
                ]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>
                    <View
                        style={[
                            styles.iconBadge,
                            { backgroundColor: theme.accentSoft, borderColor: theme.border },
                        ]}
                    >
                        <Ionicons name="key-outline" size={26} color={theme.accent} />
                    </View>
                    <Text style={[styles.title, { color: theme.text }]}>
                        Reset your password
                    </Text>
                    <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                        Enter your account email and we will send you a password reset link.
                    </Text>
                </View>

                <View style={styles.form}>
                    {formError ? (
                        <View
                            style={[
                                styles.banner,
                                {
                                    borderColor: theme.danger,
                                    backgroundColor: theme.dangerSoft,
                                },
                            ]}
                        >
                            <Ionicons name="alert-circle" size={18} color={theme.danger} />
                            <Text style={[styles.bannerText, { color: theme.danger }]}>
                                {formError}
                            </Text>
                        </View>
                    ) : null}

                    {sentTo ? (
                        <View
                            style={[
                                styles.banner,
                                {
                                    borderColor: theme.success,
                                    backgroundColor: theme.surface,
                                },
                            ]}
                        >
                            <Ionicons
                                name="checkmark-circle"
                                size={18}
                                color={theme.success}
                            />
                            <Text style={[styles.bannerText, { color: theme.success }]}>
                                If an account exists for {sentTo}, a reset link has been sent.
                                Check your inbox and spam folder.
                            </Text>
                        </View>
                    ) : null}

                    <Input
                        label="Email"
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            if (emailError) setEmailError(null);
                        }}
                        placeholder="you@university.edu"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        error={emailError}
                        editable={!submitting}
                    />

                    <Button
                        title="Send Reset Link"
                        onPress={handleReset}
                        loading={submitting}
                        style={styles.submitBtn}
                    />

                    <Button
                        title="Back to Sign In"
                        variant="ghost"
                        onPress={() => navigation.goBack()}
                        disabled={submitting}
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    container: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 12,
        gap: 24,
    },
    header: {
        gap: 8,
    },
    iconBadge: {
        width: 54,
        height: 54,
        borderRadius: 16,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    title: {
        fontSize: 28,
        fontFamily: FONTS.extrabold,
    },
    subtitle: {
        fontSize: 14.5,
        fontFamily: FONTS.regular,
        lineHeight: 21,
    },
    form: {
        gap: 15,
    },
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
    },
    bannerText: {
        flex: 1,
        fontSize: 13,
        fontFamily: FONTS.medium,
        lineHeight: 18,
    },
    submitBtn: {
        marginTop: 4,
    },
});