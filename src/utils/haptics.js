import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

async function safeRun(fn) {
    if (Platform.OS === 'web') return;
    try {
        await fn();
    } catch {
    }
}

export function hapticLight() {
    return safeRun(() =>
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    );
}

export function hapticMedium() {
    return safeRun(() =>
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    );
}

export function hapticSelection() {
    return safeRun(() => Haptics.selectionAsync());
}

export function hapticSuccess() {
    return safeRun(() =>
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    );
}

export function hapticWarning() {
    return safeRun(() =>
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
    );
}