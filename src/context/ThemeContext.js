import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_STORAGE_KEY = '@quiz_maker_theme';

export const THEMES = {
    light: {
        id: 'light',
        label: 'Light Theme',
        isDark: false,
        background: '#FFFFFF',
        surface: '#F4F4F4',
        text: '#000000',
        textMuted: '#595959',
        border: '#D4D4D4',
        accent: '#000000',
        accentText: '#FFFFFF',
        accentSoft: 'rgba(0, 0, 0, 0.07)',
        danger: '#DC2626',
        dangerSoft: 'rgba(220, 38, 38, 0.10)',
        success: '#333333',
        warning: '#D97706',
    },
    dark: {
        id: 'dark',
        label: 'Dark Theme',
        isDark: true,
        background: '#000000',
        surface: '#121212',
        text: '#FFFFFF',
        textMuted: '#A6A6A6',
        border: '#2B2B2B',
        accent: '#FFFFFF',
        accentText: '#000000',
        accentSoft: 'rgba(255, 255, 255, 0.12)',
        danger: '#EF4444',
        dangerSoft: 'rgba(239, 68, 68, 0.16)',
        success: '#CCCCCC',
        warning: '#F59E0B',
    },
    cyberpunk: {
        id: 'cyberpunk',
        label: 'CyberPunk',
        isDark: true,
        background: '#0A0408',
        surface: '#180910',
        text: '#55EAD4',
        textMuted: '#E54858',
        border: '#C5003C',
        accent: '#FCEE0A',
        accentText: '#0A0408',
        accentSoft: 'rgba(252, 238, 10, 0.15)',
        danger: '#FF003C',
        dangerSoft: 'rgba(255, 0, 60, 0.18)',
        success: '#05FFA1',
        warning: '#FF9900',
    },
    barbie: {
        id: 'barbie',
        label: 'Barbie',
        isDark: false,
        background: '#FDE4F0',
        surface: '#FFFFFF',
        text: '#2B192E',
        textMuted: '#6E5A70',
        border: '#7DD3FC',
        accent: '#F0569C',
        accentText: '#FFFFFF',
        accentSoft: 'rgba(240, 86, 156, 0.14)',
        danger: '#E11D48',
        dangerSoft: 'rgba(225, 29, 72, 0.12)',
        success: '#16A34A',
        warning: '#D97706',
    },
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const [themeId, setThemeId] = useState('light');
    const [isThemeReady, setIsThemeReady] = useState(false);

    useEffect(() => {
        let isMounted = true;

        async function loadSavedTheme() {
            try {
                const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
                if (isMounted && saved && THEMES[saved]) {
                    setThemeId(saved);
                }
            } catch (error) {
                console.warn('[ThemeContext] Could not load saved theme:', error);
            } finally {
                if (isMounted) {
                    setIsThemeReady(true);
                }
            }
        }

        loadSavedTheme();
        return () => {
            isMounted = false;
        };
    }, []);

    async function setTheme(nextThemeId) {
        if (!THEMES[nextThemeId]) return;
        setThemeId(nextThemeId);
        try {
            await AsyncStorage.setItem(THEME_STORAGE_KEY, nextThemeId);
        } catch (error) {
            console.warn('[ThemeContext] Could not save theme:', error);
        }
    }

    const value = {
        themeId,
        theme: THEMES[themeId],
        setTheme,
        availableThemes: Object.values(THEMES),
        isThemeReady,
    };

    return (
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used inside a ThemeProvider');
    }
    return context;
}