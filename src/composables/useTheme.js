import { ref, watch } from 'vue'

const THEME_KEY = 'trackduit_theme'

export function useTheme() {
    const getInitialTheme = () => {
        try {
            const saved = localStorage.getItem(THEME_KEY)
            if (saved) return saved
        } catch (e) {
            console.error('Error loading theme:', e)
        }
        // Default to dark theme
        return 'dark'
    }

    const theme = ref(getInitialTheme())

    const toggleTheme = () => {
        theme.value = theme.value === 'dark' ? 'light' : 'dark'
    }

    watch(theme, (newTheme) => {
        document.documentElement.setAttribute('data-theme', newTheme)
        localStorage.setItem(THEME_KEY, newTheme)
    })

    return {
        theme,
        toggleTheme
    }
}
