import { ref } from 'vue'
import api from '../services/api'

export function useGoals() {
    const goals = ref([])
    const isLoading = ref(false)
    const error = ref(null)

    const fetchGoals = async () => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.get('/goals')
            goals.value = response.data.data
            return goals.value
        } catch (err) {
            error.value = err.message || 'Gagal memuat goals'
            console.error(err)
        } finally {
            isLoading.value = false
        }
    }

    const addGoal = async (goalData) => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.post('/goals', goalData)
            goals.value.push(response.data.data)
            return response.data.data
        } catch (err) {
            error.value = err.message || 'Gagal menambah goal'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    const updateGoal = async (id, goalData) => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.put(`/goals/${id}`, goalData)
            const updatedGoal = response.data.data
            const index = goals.value.findIndex(g => g.id === id)
            if (index !== -1) {
                goals.value[index] = updatedGoal
            }
            return updatedGoal
        } catch (err) {
            error.value = err.message || 'Gagal mengupdate goal'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    const addContribution = async (id, amount) => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.post(`/goals/${id}/contribute`, { amount })
            const updatedGoal = response.data.data
            const index = goals.value.findIndex(g => g.id === id)
            if (index !== -1) {
                goals.value[index] = updatedGoal
            }
            return updatedGoal
        } catch (err) {
            error.value = err.message || 'Gagal menambah kontribusi'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    const deleteGoal = async (id) => {
        isLoading.value = true
        error.value = null
        try {
            await api.delete(`/goals/${id}`)
            goals.value = goals.value.filter(g => g.id !== id)
            return true
        } catch (err) {
            error.value = err.message || 'Gagal menghapus goal'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    return {
        goals,
        isLoading,
        error,
        fetchGoals,
        addGoal,
        updateGoal,
        addContribution,
        deleteGoal
    }
}
