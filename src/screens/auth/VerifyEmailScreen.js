import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Button from '../../components/Button';
import Card from '../../components/Card';
import StatusBanner from '../../components/StatusBanner';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';

const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyEmailScreen() {
    const {
        user,
        refreshVerificationStatus,
        resendVerificationEmail,
        logout,
    } = useAuth();
    const { theme } = useTheme();

    const [checking, setChecking] = useState(false);
    const [resending, setResending] = useState(false);
    const [signingOut, setSigningOut] = useState(false);
    const [cooldown, setCooldown] = useState(0);
    const [statusMessage, setStatusMessage] = useState(null);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => {
            setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    async function handleRefreshStatus() {
        setStatusMessage(null);
        setChecking(true);
        try {
            const verified = await refreshVerificationStatus();
            if (!verified) {
                setStatusMessage({
                    type: 'warning',
                    text: 'Your email is not verified yet. Open the link in your inbox (check Spam too), then tap Refresh again.',
                });
            }
        } catch (error) {
            setStatusMessage({
                type: 'danger',
                text: getFirebaseErrorMessage(error),
            });
        } finally {
            setChecking(false);
        }
    }

    async function handleResend() {
        setStatusMessage(null);
        setResending(true);
        try {
            await resendVerificationEmail();
            setCooldown(RESEND_COOLDOWN_SECONDS);
            setStatusMessage({
                type: 'success',
                text: 'Verification email sent. Check your inbox and spam folder.',
            });
        } catch (error) {
            setStatusMessage({
                type: 'danger',
                text: getFirebaseErrorMessage(error),
            });
        } finally {
            setResending(false);
        }
    }

    async function handleLogout() {
        setSigningOut(true);
        try {
            await logout();
        } catch (error) {
            setStatusMessage({
                type: 'danger',
                text: getFirebaseErrorMessage(error),
            });
            setSigningOut(false);
        }
    }

    const busy = checking || resending || signingOut;

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={styles.container}
        >
            <Card style={styles.card}>
                <View
                    style={[
                        styles.iconBadge,
                        {
                            backgroundColor: theme.background,
                            borderColor: theme.border,
                        },
                    ]}
                >
                    <Ionicons name="mail-unread-outline" size={34} color={theme.accent} />
                </View>

                <Text style={[styles.title, { color: theme.text }]}>
                    Check your inbox
                </Text>

                <Text style={[styles.body, { color: theme.textMuted }]}>
                    We sent a verification link to:
                </Text>
                <Text style={[styles.email, { color: theme.text }]}>
                    {user?.email || 'your email address'}
                </Text>
                <Text style={[styles.body, { color: theme.textMuted }]}>
                    Click the link in that email, then tap the button below to enter Quiz
                    Maker.
                </Text>

                <StatusBanner
                    type={statusMessage?.type}
                    message={statusMessage?.text}
                />

                <View style={styles.actions}>
                    <Button
                        title="I've Verified (Refresh)"
                        onPress={handleRefreshStatus}
                        loading={checking}
                        disabled={busy}
                    />

                    <Button
                        title={
                            cooldown > 0
                                ? `Resend Email (${cooldown}s)`
                                : 'Resend Verification Email'
                        }
                        variant="outline"
                        onPress={handleResend}
                        loading={resending}
                        disabled={busy || cooldown > 0}
                    />

                    <Button
                        title="Sign Out"
                        variant="ghost"
                        onPress={handleLogout}
                        loading={signingOut}
                        disabled={busy}
                    />
                </View>
            </Card>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    card: {
        gap: 12,
        alignItems: 'center',
    },
    iconBadge: {
        width: 68,
        height: 68,
        borderRadius: 34,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        textAlign: 'center',
    },
    email: {
        fontSize: 15,
        fontWeight: '700',
        textAlign: 'center',
    },
    body: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    },
    actions: {
        width: '100%',
        gap: 10,
        marginTop: 8,
    },
});