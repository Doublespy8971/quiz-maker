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
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Input from '../../components/Input';
import StatusBanner from '../../components/StatusBanner';
import { validateLoginForm } from '../../utils/validators';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';

export default function LoginScreen({ navigation }) {
    const { signIn } = useAuth();
    const { theme } = useTheme();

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
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.header}>
                    <Text style={[styles.title, { color: theme.text }]}>Welcome back</Text>
                    <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                        Sign in to take and create community quizzes.
                    </Text>
                </View>

                <Card style={styles.card}>
                    <StatusBanner type="danger" message={formError} />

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

                    <Button title="Sign In" onPress={handleLogin} loading={submitting} />
                </Card>

                <View style={styles.footer}>
                    <Text style={{ color: theme.textMuted }}>Don't have an account? </Text>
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
        padding: 20,
        gap: 20,
    },
    header: {
        gap: 6,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
    },
    subtitle: {
        fontSize: 15,
    },
    card: {
        gap: 14,
    },
    forgotLink: {
        alignSelf: 'flex-end',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    linkText: {
        fontSize: 14,
        fontWeight: '600',
        textDecorationLine: 'underline',
    },
});