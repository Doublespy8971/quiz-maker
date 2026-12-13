import React, { useRef } from 'react';
import { Animated, Pressable } from 'react-native';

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

    function animateTo(toValue) {
        Animated.spring(scale, {
            toValue,
            useNativeDriver: true,
            speed: 45,
            bounciness: 4,
        }).start();
    }

    return (
        <Animated.View style={[style, { transform: [{ scale }] }]}>
            <Pressable
                disabled={disabled}
                onPress={onPress}
                onPressIn={() => {
                    if (!disabled) animateTo(activeScale);
                }}
                onPressOut={() => animateTo(1)}
                accessibilityLabel={accessibilityLabel}
                style={contentStyle}
            >
                {children}
            </Pressable>
        </Animated.View>
    );
}