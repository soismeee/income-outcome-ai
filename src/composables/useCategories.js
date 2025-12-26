import { ref } from 'vue'
import api from '../services/api'
import { useAuth } from './useAuth'

export function useCategories() {
    const { user } = useAuth()
    const categories = ref([])
    const isLoading = ref(false)
    const error = ref(null)

    const fetchCategories = async (type = null) => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.get('/categories', { params: { type } })
            const data = response.data.data

            // If the response is grouped (object with income/expense keys), flatten it
            if (data && !Array.isArray(data) && typeof data === 'object') {
                categories.value = [...(data.income || []), ...(data.expense || [])]
            } else {
                categories.value = data || []
            }

            return categories.value
        } catch (err) {
            error.value = err.message || 'Gagal memuat kategori'
            console.error(err)
        } finally {
            isLoading.value = false
        }
    }

    const addCategory = async (categoryData) => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.post('/categories', categoryData)
            // Refresh categories
            await fetchCategories()
            return response.data.data
        } catch (err) {
            error.value = err.message || 'Gagal menambah kategori'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    const updateCategory = async (id, categoryData) => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.put(`/categories/${id}`, categoryData)
            await fetchCategories()
            return response.data.data
        } catch (err) {
            error.value = err.message || 'Gagal mengupdate kategori'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    const deleteCategory = async (id) => {
        isLoading.value = true
        error.value = null
        try {
            await api.delete(`/categories/${id}`)
            // Refresh categories
            await fetchCategories()
            return true
        } catch (err) {
            error.value = err.message || 'Gagal menghapus kategori'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    return {
        categories,
        isLoading,
        error,
        fetchCategories,
        addCategory,
        updateCategory,
        deleteCategory
    }
}
