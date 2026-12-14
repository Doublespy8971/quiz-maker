import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/Button';
import { getFirebaseErrorMessage } from '../../utils/firebaseErrors';
import { FONTS } from '../../utils/typography';

const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyEmailScreen() {
    const {
        user,
        refreshVerificationStatus,
        resendVerificationEmail,
        logout,
    } = useAuth();
    const { theme } = useTheme();
    const { showToast } = useToast();
    const insets = useSafeAreaInsets();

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
            } else {
                showToast('Email verified! Welcome to Quiz Maker.', 'success');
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
            showToast('Verification email resent', 'success');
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
    const statusColor =
        statusMessage?.type === 'warning' ? theme.warning : theme.danger;

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={[
                styles.container,
                {
                    paddingTop: Math.max(insets.top + 32, 48),
                    paddingBottom: Math.max(insets.bottom + 24, 32),
                },
            ]}
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.hero}>
                <View
                    style={[
                        styles.iconBadge,
                        { backgroundColor: theme.accentSoft, borderColor: theme.border },
                    ]}
                >
                    <Ionicons name="mail-unread-outline" size={34} color={theme.accent} />
                </View>

                <Text style={[styles.brandName, { color: theme.accent }]}>
                    QUIZ MAKER
                </Text>
                <Text style={[styles.title, { color: theme.text }]}>
                    Check your inbox
                </Text>

                <Text style={[styles.body, { color: theme.textMuted }]}>
                    We sent a verification link to
                </Text>

                <View
                    style={[
                        styles.emailPill,
                        { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}
                >
                    <Text style={[styles.email, { color: theme.text }]}>
                        {user?.email || 'your email address'}
                    </Text>
                </View>

                <Text style={[styles.body, { color: theme.textMuted }]}>
                    Click the link in that email, then tap Refresh below to enter.
                </Text>
            </View>

            {statusMessage ? (
                <View
                    style={[
                        styles.banner,
                        {
                            borderColor: statusColor,
                            backgroundColor:
                                statusMessage.type === 'danger'
                                    ? theme.dangerSoft
                                    : theme.surface,
                        },
                    ]}
                >
                    <Text style={[styles.bannerText, { color: statusColor }]}>
                        {statusMessage.text}
                    </Text>
                </View>
            ) : null}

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
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
        gap: 22,
    },
    hero: {
        alignItems: 'center',
        gap: 10,
    },
    iconBadge: {
        width: 72,
        height: 72,
        borderRadius: 22,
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
        fontSize: 28,
        fontFamily: FONTS.extrabold,
        textAlign: 'center',
    },
    emailPill: {
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 16,
        paddingVertical: 8,
        marginVertical: 2,
    },
    email: {
        fontSize: 14,
        fontFamily: FONTS.bold,
        textAlign: 'center',
    },
    body: {
        fontSize: 14.5,
        fontFamily: FONTS.regular,
        textAlign: 'center',
        lineHeight: 21,
    },
    banner: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
    },
    bannerText: {
        fontSize: 13,
        fontFamily: FONTS.medium,
        textAlign: 'center',
        lineHeight: 19,
    },
    actions: {
        gap: 10,
    },
});