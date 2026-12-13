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
        danger: '#1A1A1A',
        success: '#333333',
        warning: '#595959',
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
        danger: '#E5E5E5',
        success: '#CCCCCC',
        warning: '#A6A6A6',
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
        danger: '#FF003C',
        success: '#05FFA1',
        warning: '#FF9900',
    },
    royal: {
        id: 'royal',
        label: 'Royal',
        isDark: true,
        background: '#721318',
        surface: '#430B0E',
        text: '#FFF7ED',
        textMuted: '#E6C2B5',
        border: '#F5B82E',
        accent: '#F5B82E',
        accentText: '#2B0608',
        danger: '#F87171',
        success: '#4ADE80',
        warning: '#FACC15',
    },
    sugar: {
        id: 'sugar',
        label: 'Sugar',
        isDark: false,
        background: '#E8FAFC',
        surface: '#FFFFFF',
        text: '#144B58',
        textMuted: '#4F7F8B',
        border: '#99E9F2',
        accent: '#D15B8F',
        accentText: '#FFFFFF',
        danger: '#DC2626',
        success: '#0D9488',
        warning: '#D97706',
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
        danger: '#E11D48',
        success: '#16A34A',
        warning: '#D97706',
    },
    earth: {
        id: 'earth',
        label: 'Earth',
        isDark: false,
        background: '#E2F3EC',
        surface: '#FFFFFF',
        text: '#0F3D31',
        textMuted: '#4B7468',
        border: '#8FD3BA',
        accent: '#138A63',
        accentText: '#FFFFFF',
        danger: '#DC2626',
        success: '#15803D',
        warning: '#B45309',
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