import React, { useRef } from 'react';
import { Animated, Easing, Pressable } from 'react-native';

export default function PressableScale({
    children,
    onPress,
    disabled = false,
    activeScale = 0.96,
    style,
    contentStyle,
    accessibilityLabel,
}) {
    const scale = useRef(new Animated.Value(1)).current;

    function animateTo(toValue, duration) {
        Animated.timing(scale, {
            toValue,
            duration,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
        }).start();
    }

    return (
        <Animated.View style={[style, { transform: [{ scale }] }]}>
            <Pressable
                disabled={disabled}
                onPress={onPress}
                onPressIn={() => {
                    if (!disabled) animateTo(activeScale, 75);
                }}
                onPressOut={() => animateTo(1, 110)}
                accessibilityLabel={accessibilityLabel}
                style={contentStyle}
            >
                {children}
            </Pressable>
        </Animated.View>
    );
}