import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

const MAX_STAGGER_ITEMS = 5;
const STAGGER_MS = 25;

export default function FadeInSlide({
    children,
    index = 0,
    offset = 10,
    style,
}) {
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(offset)).current;

    useEffect(() => {
        const delay = index < MAX_STAGGER_ITEMS ? index * STAGGER_MS : 0;

        const entrance = Animated.parallel([
            Animated.timing(opacity, {
                toValue: 1,
                duration: 170,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.timing(translateY, {
                toValue: 0,
                duration: 180,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
        ]);

        const anim =
            delay > 0
                ? Animated.sequence([Animated.delay(delay), entrance])
                : entrance;

        anim.start();
        return () => anim.stop();
    }, [index, opacity, translateY]);

    return (
        <Animated.View
            style={[
                style,
                {
                    opacity,
                    transform: [{ translateY }],
                },
            ]}
        >
            {children}
        </Animated.View>
    );
}