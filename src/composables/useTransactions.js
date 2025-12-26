import { ref, computed } from 'vue'
import api from '../services/api'
import { useAuth } from './useAuth'

export function useTransactions() {
    const { user } = useAuth()

    const transactions = ref([])
    const isLoading = ref(false)
    const error = ref(null)

    // Computed values based on fetched transactions
    // Note: ideally these should come from the /reports/summary endpoint for accuracy on large datasets
    // But for the current view (e.g. monthly), we can compute client side if we fetch all monthly data
    const totalIncome = computed(() => {
        return transactions.value
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + Number(t.amount), 0)
    })

    const totalExpense = computed(() => {
        return transactions.value
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + Number(t.amount), 0)
    })

    const balance = computed(() => totalIncome.value - totalExpense.value)

    const fetchTransactions = async (filters = {}) => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.get('/transactions', { params: filters })
            transactions.value = response.data.data
            return transactions.value
        } catch (err) {
            error.value = err.message || 'Gagal memuat transaksi'
            console.error(err)
        } finally {
            isLoading.value = false
        }
    }

    const addTransaction = async (transactionData) => {
        isLoading.value = true
        error.value = null
        try {
            const response = await api.post('/transactions', transactionData)
            // Add to local list or refresh
            transactions.value.unshift(response.data.data)
            return response.data.data
        } catch (err) {
            error.value = err.message || 'Gagal menambah transaksi'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    const deleteTransaction = async (id) => {
        isLoading.value = true
        error.value = null
        try {
            await api.delete(`/transactions/${id}`)
            transactions.value = transactions.value.filter(t => t.id !== id)
            return true
        } catch (err) {
            error.value = err.message || 'Gagal menghapus transaksi'
            throw err
        } finally {
            isLoading.value = false
        }
    }

    return {
        transactions,
        isLoading,
        error,
        totalIncome,
        totalExpense,
        balance,
        fetchTransactions,
        addTransaction,
        deleteTransaction
    }
}
