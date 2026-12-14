import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { validateSignUpForm } from '../../utils/validators';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { FONTS } from '../../utils/typography';

export default function SignUpScreen({ navigation }) {
    const { signUp } = useAuth();
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    function clearError(field) {
        if (fieldErrors[field]) {
            setFieldErrors((prev) => ({ ...prev, [field]: null }));
        }
    }

    async function handleSignUp() {
        setFormError('');
        const { isValid, errors } = validateSignUpForm({
            displayName,
            email,
            password,
            confirmPassword,
        });
        setFieldErrors(errors);
        if (!isValid) return;

        setSubmitting(true);
        try {
            await signUp(displayName, email, password);
        } catch (error) {
            setFormError(getFirebaseErrorMessage(error));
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
                    <Text style={[styles.brandTag, { color: theme.accent }]}>
                        JOIN QUIZ MAKER
                    </Text>
                    <Text style={[styles.title, { color: theme.text }]}>
                        Create your account
                    </Text>
                    <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                        We will send a quick verification link to your email before you
                        enter.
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

                    <Input
                        label="Display Name"
                        value={displayName}
                        onChangeText={(text) => {
                            setDisplayName(text);
                            clearError('displayName');
                        }}
                        placeholder="e.g. Ali Khan"
                        autoCapitalize="words"
                        error={fieldErrors.displayName}
                        editable={!submitting}
                    />

                    <Input
                        label="Email"
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            clearError('email');
                        }}
                        placeholder="you@university.edu"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        error={fieldErrors.email}
                        editable={!submitting}
                    />

                    <Input
                        label="Password"
                        value={password}
                        onChangeText={(text) => {
                            setPassword(text);
                            clearError('password');
                        }}
                        placeholder="At least 6 characters"
                        secureTextEntry
                        autoCapitalize="none"
                        error={fieldErrors.password}
                        editable={!submitting}
                    />

                    <Input
                        label="Confirm Password"
                        value={confirmPassword}
                        onChangeText={(text) => {
                            setConfirmPassword(text);
                            clearError('confirmPassword');
                        }}
                        placeholder="Re-enter your password"
                        secureTextEntry
                        autoCapitalize="none"
                        error={fieldErrors.confirmPassword}
                        editable={!submitting}
                    />

                    <Button
                        title="Create Account"
                        onPress={handleSignUp}
                        loading={submitting}
                        style={styles.submitBtn}
                    />
                </View>

                <View style={styles.footer}>
                    <Text style={[styles.footerText, { color: theme.textMuted }]}>
                        Already have an account?{' '}
                    </Text>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        disabled={submitting}
                    >
                        <Text style={[styles.linkText, { color: theme.accent }]}>
                            Sign In
                        </Text>
                    </TouchableOpacity>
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
        paddingTop: 8,
        gap: 24,
    },
    header: {
        gap: 6,
    },
    brandTag: {
        fontSize: 12,
        fontFamily: FONTS.extrabold,
        letterSpacing: 1.4,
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
        marginTop: 6,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 4,
    },
    footerText: {
        fontSize: 14,
        fontFamily: FONTS.regular,
    },
    linkText: {
        fontSize: 14,
        fontFamily: FONTS.bold,
    },
});