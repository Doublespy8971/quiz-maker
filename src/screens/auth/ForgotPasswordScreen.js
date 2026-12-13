import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Button from '../../components/Button';
import Card from '../../components/Card';
import Input from '../../components/Input';
import StatusBanner from '../../components/StatusBanner';
import { validateEmail } from '../../utils/validators';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';

export default function ForgotPasswordScreen({ navigation }) {
    const { sendPasswordReset } = useAuth();
    const { theme } = useTheme();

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
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.header}>
                    <Text style={[styles.title, { color: theme.text }]}>
                        Reset your password
                    </Text>
                    <Text style={[styles.subtitle, { color: theme.textMuted }]}>
                        Enter your account email and we will send you a password reset link.
                    </Text>
                </View>

                <Card style={styles.card}>
                    <StatusBanner type="danger" message={formError} />
                    <StatusBanner
                        type="success"
                        message={
                            sentTo
                                ? `If an account exists for ${sentTo}, a password reset link has been sent. Check your inbox and spam folder.`
                                : ''
                        }
                    />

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
                    />

                    <Button
                        title="Back to Sign In"
                        variant="ghost"
                        onPress={() => navigation.goBack()}
                        disabled={submitting}
                    />
                </Card>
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
});