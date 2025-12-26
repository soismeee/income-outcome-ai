import { ref, computed } from 'vue'
import api from '../services/api'

// Global state
const user = ref(JSON.parse(localStorage.getItem('trackduit_user')))
const token = ref(localStorage.getItem('trackduit_token'))

export function useAuth() {
    const isLoading = ref(false)
    const error = ref(null)

    const isAuthenticated = computed(() => !!token.value && !!user.value)

    const setUser = (userData, tokenData) => {
        user.value = userData
        token.value = tokenData

        if (userData) {
            localStorage.setItem('trackduit_user', JSON.stringify(userData))
        } else {
            localStorage.removeItem('trackduit_user')
        }

        if (tokenData) {
            localStorage.setItem('trackduit_token', tokenData)
        } else {
            localStorage.removeItem('trackduit_token')
        }
    }

    const register = async (name, email, password) => {
        isLoading.value = true
        error.value = null

        try {
            const response = await api.post('/auth/register', {
                name,
                email,
                password
            })

            const { user: userData, token: tokenData } = response.data.data
            setUser(userData, tokenData)
            return true
        } catch (err) {
            error.value = err.message || 'Gagal mendaftar'
            return false
        } finally {
            isLoading.value = false
        }
    }

    const login = async (email, password) => {
        isLoading.value = true
        error.value = null

        try {
            const response = await api.post('/auth/login', {
                email,
                password
            })

            const { user: userData, token: tokenData } = response.data.data
            setUser(userData, tokenData)
            return true
        } catch (err) {
            error.value = err.message || 'Gagal login'
            return false
        } finally {
            isLoading.value = false
        }
    }

    const logout = async () => {
        try {
            if (isAuthenticated.value) {
                await api.post('/auth/logout')
            }
        } catch (err) {
            console.error('Logout error:', err)
        } finally {
            setUser(null, null)
            // Force reload to clear any other state
            window.location.href = '/login'
        }
    }

    const fetchUser = async () => {
        if (!token.value) return

        try {
            const response = await api.get('/auth/me')
            const userData = response.data.data.user
            // Update user data but keep token
            user.value = userData
            localStorage.setItem('trackduit_user', JSON.stringify(userData))
        } catch (err) {
            // If valid token but invalid session, logout
            if (err.response?.status === 401) {
                logout()
            }
        }
    }

    const updateProfile = async (data) => {
        isLoading.value = true
        error.value = null

        try {
            const response = await api.put('/auth/profile', data)
            const updatedUser = response.data.data.user

            // Update local state
            user.value = updatedUser
            localStorage.setItem('trackduit_user', JSON.stringify(updatedUser))

            return true
        } catch (err) {
            error.value = err.response?.data?.message || err.message || 'Gagal memperbarui profil'
            return false
        } finally {
            isLoading.value = false
        }
    }

    return {
        user,
        token,
        isAuthenticated,
        isLoading,
        error,
        register,
        login,
        logout,
        fetchUser,
        updateProfile
    }
}
