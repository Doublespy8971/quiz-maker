import React from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import PressableScale from './PressableScale';
import { hapticLight, hapticMedium } from '../utils/haptics';
import { FONTS } from '../utils/typography';

export default function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}) {
  const { theme } = useTheme();
  const isDisabled = disabled || loading;

  const palette = {
    primary: {
      bg: theme.accent,
      border: theme.accent,
      text: theme.accentText,
    },
    outline: {
      bg: 'transparent',
      border: theme.border,
      text: theme.text,
    },
    danger: {
      bg: theme.danger,
      border: theme.danger,
      text: '#FFFFFF',
    },
    ghost: {
      bg: 'transparent',
      border: 'transparent',
      text: theme.accent,
    },
  }[variant] || {
    bg: theme.accent,
    border: theme.accent,
    text: theme.accentText,
  };

  function handlePress() {
    if (variant === 'danger') {
      hapticMedium();
    } else {
      hapticLight();
    }
    if (onPress) onPress();
  }

  return (
    <PressableScale
      onPress={handlePress}
      disabled={isDisabled}
      activeScale={0.96}
      style={style}
      contentStyle={[
        styles.button,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          opacity: isDisabled ? 0.55 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <Text style={[styles.label, { color: palette.text }]}>{title}</Text>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 15,
    fontFamily: FONTS.semibold,
  },
});