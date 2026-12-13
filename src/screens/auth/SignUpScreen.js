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
import { validateSignUpForm } from '../../utils/validators';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';

export default function SignUpScreen({ navigation }) {
    const { signUp } = useAuth();
    const { theme } = useTheme();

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
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.header}>
                    <Text style={[styles.title, { color: theme.text }]}>
                        Create your account
                    </Text>
                    <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                        We will send a verification link to your email before you enter.
                    </Text>
                </View>

                <Card style={styles.card}>
                    <StatusBanner type="danger" message={formError} />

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
                    />
                </Card>

                <View style={styles.footer}>
                    <Text style={{ color: theme.textMuted }}>Already have an account? </Text>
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
        justifyContent: 'center',
        padding: 20,
        gap: 20,
    },
    header: {
        gap: 6,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
    },
    subtitle: {
        fontSize: 15,
    },
    card: {
        gap: 14,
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