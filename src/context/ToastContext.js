import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';
import {
    Animated,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from './ThemeContext';
import { hapticSuccess, hapticWarning } from '../utils/haptics';
import { FONTS } from '../utils/typography';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const [toast, setToast] = useState(null);
    const translateY = useRef(new Animated.Value(-100)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const hideTimerRef = useRef(null);

    const hideToast = useCallback(() => {
        if (hideTimerRef.current) {
            clearTimeout(hideTimerRef.current);
            hideTimerRef.current = null;
        }

        Animated.parallel([
            Animated.timing(translateY, {
                toValue: -100,
                duration: 180,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: 0,
                duration: 160,
                useNativeDriver: true,
            }),
        ]).start(({ finished }) => {
            if (finished) setToast(null);
        });
    }, [opacity, translateY]);

    const showToast = useCallback(
        (message, type = 'success', duration = 2600) => {
            if (!message) return;

            if (hideTimerRef.current) {
                clearTimeout(hideTimerRef.current);
            }

            if (type === 'error') {
                hapticWarning();
            } else {
                hapticSuccess();
            }

            setToast({ message, type });
            translateY.setValue(-100);
            opacity.setValue(0);

            Animated.parallel([
                Animated.spring(translateY, {
                    toValue: 0,
                    useNativeDriver: true,
                    speed: 22,
                    bounciness: 6,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 160,
                    useNativeDriver: true,
                }),
            ]).start();

            hideTimerRef.current = setTimeout(hideToast, duration);
        },
        [hideToast, opacity, translateY]
    );

    useEffect(() => {
        return () => {
            if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        };
    }, []);

    const accentColor =
        toast?.type === 'error'
            ? theme.danger
            : toast?.type === 'info'
                ? theme.accent
                : theme.success;

    const iconName =
        toast?.type === 'error'
            ? 'alert-circle'
            : toast?.type === 'info'
                ? 'information-circle'
                : 'checkmark-circle';

    return (
        <ToastContext.Provider value={{ showToast, hideToast }}>
            {children}

            {toast ? (
                <View
                    pointerEvents="box-none"
                    style={[styles.overlay, { top: Math.max(insets.top + 8, 16) }]}
                >
                    <Animated.View
                        style={[
                            styles.pillWrap,
                            {
                                opacity,
                                transform: [{ translateY }],
                            },
                        ]}
                    >
                        <Pressable
                            onPress={hideToast}
                            style={[
                                styles.pill,
                                {
                                    backgroundColor: theme.surface,
                                    borderColor: accentColor,
                                },
                                !theme.isDark && styles.shadow,
                            ]}
                        >
                            <Ionicons name={iconName} size={20} color={accentColor} />
                            <Text
                                style={[styles.message, { color: theme.text }]}
                                numberOfLines={2}
                            >
                                {toast.message}
                            </Text>
                        </Pressable>
                    </Animated.View>
                </View>
            ) : null}
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used inside a ToastProvider');
    }
    return context;
}

const styles = StyleSheet.create({
    overlay: {
        position: 'absolute',
        left: 16,
        right: 16,
        alignItems: 'center',
        zIndex: 999,
    },
    pillWrap: {
        width: '100%',
        maxWidth: 420,
    },
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: 14,
        borderWidth: 1.5,
    },
    message: {
        flex: 1,
        fontSize: 13.5,
        fontFamily: FONTS.semibold,
        lineHeight: 19,
    },
    shadow: Platform.select({
        ios: {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.14,
            shadowRadius: 12,
        },
        android: {
            elevation: 6,
        },
        default: {},
    }),
});