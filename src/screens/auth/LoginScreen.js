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
import { validateLoginForm } from '../../utils/validators';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { FONTS } from '../../utils/typography';

export default function LoginScreen({ navigation }) {
    const { signIn, isFirebaseConfigured } = useAuth();
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleLogin() {
        setFormError('');
        const { isValid, errors } = validateLoginForm({ email, password });
        setFieldErrors(errors);
        if (!isValid) return;

        setSubmitting(true);
        try {
            await signIn(email, password);
        } catch (error) {
            setFormError(getFirebaseErrorMessage(error));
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
                    {
                        paddingTop: Math.max(insets.top + 32, 48),
                        paddingBottom: Math.max(insets.bottom + 24, 32),
                    },
                ]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.brandHeader}>
                    <View
                        style={[
                            styles.brandBadge,
                            { backgroundColor: theme.accentSoft, borderColor: theme.border },
                        ]}
                    >
                        <Ionicons name="school" size={26} color={theme.accent} />
                    </View>
                    <Text style={[styles.brandName, { color: theme.accent }]}>
                        QUIZ MAKER
                    </Text>
                    <Text style={[styles.title, { color: theme.text }]}>
                        Welcome back
                    </Text>
                    <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                        Sign in to take, build, and share course quizzes.
                    </Text>
                </View>

                <View style={styles.form}>
                    {!isFirebaseConfigured ? (
                        <View
                            style={[
                                styles.banner,
                                {
                                    borderColor: theme.warning,
                                    backgroundColor: theme.accentSoft,
                                },
                            ]}
                        >
                            <Ionicons name="construct-outline" size={18} color={theme.warning} />
                            <Text style={[styles.bannerText, { color: theme.text }]}>
                                Firebase is not connected yet. Add your EXPO_PUBLIC_FIREBASE_*
                                environment variables in Vercel Project Settings and redeploy.
                            </Text>
                        </View>
                    ) : null}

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
                        label="Email"
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            if (fieldErrors.email) {
                                setFieldErrors((prev) => ({ ...prev, email: null }));
                            }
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
                            if (fieldErrors.password) {
                                setFieldErrors((prev) => ({ ...prev, password: null }));
                            }
                        }}
                        placeholder="Enter your password"
                        secureTextEntry
                        autoCapitalize="none"
                        error={fieldErrors.password}
                        editable={!submitting}
                    />

                    <TouchableOpacity
                        onPress={() => navigation.navigate('ForgotPassword')}
                        disabled={submitting}
                        style={styles.forgotLink}
                    >
                        <Text style={[styles.linkText, { color: theme.accent }]}>
                            Forgot password?
                        </Text>
                    </TouchableOpacity>

                    <Button
                        title="Sign In"
                        onPress={handleLogin}
                        loading={submitting}
                        style={styles.submitBtn}
                    />
                </View>

                <View style={styles.footer}>
                    <Text style={[styles.footerText, { color: theme.textMuted }]}>
                        Don't have an account?{' '}
                    </Text>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('SignUp')}
                        disabled={submitting}
                    >
                        <Text style={[styles.linkText, { color: theme.accent }]}>
                            Sign Up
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
        justifyContent: 'center',
        paddingHorizontal: 24,
        gap: 28,
    },
    brandHeader: {
        gap: 8,
    },
    brandBadge: {
        width: 54,
        height: 54,
        borderRadius: 16,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    brandName: {
        fontSize: 12,
        fontFamily: FONTS.extrabold,
        letterSpacing: 1.4,
    },
    title: {
        fontSize: 30,
        fontFamily: FONTS.extrabold,
    },
    subtitle: {
        fontSize: 15,
        fontFamily: FONTS.regular,
        lineHeight: 22,
    },
    form: {
        gap: 16,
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
    forgotLink: {
        alignSelf: 'flex-end',
        marginTop: -4,
    },
    submitBtn: {
        marginTop: 4,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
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