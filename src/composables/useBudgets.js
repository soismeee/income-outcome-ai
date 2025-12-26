import { ref } from 'vue'
import api from '../services/api'

export function useBudgets() {
    const budgets = ref([])
    const isLoading = ref(false)
    const error = ref(null)

    const fetchBudgets = async (month, year) => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.get('/budgets', { params: { month, year } })
            budgets.value = response.data.data
            return budgets.value
        } catch (err) {
            error.value = err.message || 'Gagal memuat budget'
            console.error(err)
        } finally {
            isLoading.value = false
        }
    }

    const upsertBudget = async (budgetData) => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.post('/budgets', budgetData)
            // Refresh list
            // In a real app we might just update the local list, but here we might need to re-fetch if month changed or to get calculated 'spent'
            // But upsert response returns the budget. 'spent' calculation happens on fetch.
            // So fetch again is safer or we assume spent doesn't change immediately? 
            // Actually spent depends on transactions. Adding budget doesn't change spent.
            // But we need to update the budgets list.
            const updatedBudget = response.data.data

            const index = budgets.value.findIndex(b => b.id === updatedBudget.id)
            if (index !== -1) {
                budgets.value[index] = { ...budgets.value[index], ...updatedBudget }
            } else {
                // Assume spent is 0 if new (or we should fetch again)
                budgets.value.push({ ...updatedBudget, spent: 0 })
            }

            return updatedBudget
        } catch (err) {
            error.value = err.message || 'Gagal menyimpan budget'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    const deleteBudget = async (id) => {
        isLoading.value = true
        error.value = null
        try {
            await api.delete(`/budgets/${id}`)
            budgets.value = budgets.value.filter(b => b.id !== id)
            return true
        } catch (err) {
            error.value = err.message || 'Gagal menghapus budget'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    return {
        budgets,
        isLoading,
        error,
        fetchBudgets,
        upsertBudget,
        deleteBudget
    }
}
