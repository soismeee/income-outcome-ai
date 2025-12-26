import { ref } from 'vue'
import api from '../services/api'

export function useReports() {
    const isLoading = ref(false)
    const error = ref(null)

    const summary = ref({
        income: 0,
        expense: 0,
        balance: 0
    })

    const categoryBreakdown = ref([])
    const trendData = ref([])

    const getDatesForPeriod = (period) => {
        const now = new Date()
        let startDate = new Date()
        let endDate = new Date()

        switch (period) {
            case 'daily':
                startDate.setHours(0, 0, 0, 0)
                endDate.setHours(23, 59, 59, 999)
                break
            case 'weekly':
                const day = now.getDay()
                const diff = now.getDate() - day + (day === 0 ? -6 : 1) // adjust when day is sunday
                startDate.setDate(diff)
                startDate.setHours(0, 0, 0, 0)
                endDate.setHours(23, 59, 59, 999)
                break
            case 'monthly':
                startDate.setDate(1)
                startDate.setHours(0, 0, 0, 0)
                endDate.setMonth(endDate.getMonth() + 1)
                endDate.setDate(0)
                endDate.setHours(23, 59, 59, 999)
                break
            case 'yearly':
                startDate.setMonth(0, 1)
                startDate.setHours(0, 0, 0, 0)
                endDate.setMonth(11, 31)
                endDate.setHours(23, 59, 59, 999)
                break
        }

        return {
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0]
        }
    }

    const fetchReportData = async (period = 'monthly') => {
        isLoading.value = true
        error.value = null
        const { startDate, endDate } = getDatesForPeriod(period)

        try {
            const [summaryRes, breakdownRes, trendRes] = await Promise.all([
                api.get('/reports/summary', { params: { startDate, endDate } }),
                api.get('/reports/category', { params: { startDate, endDate, type: 'expense' } }),
                api.get('/reports/trend', { params: { startDate, endDate } })
            ])

            summary.value = summaryRes.data.data
            categoryBreakdown.value = breakdownRes.data.data.categories || []
            trendData.value = trendRes.data.data
        } catch (err) {
            error.value = err.message || 'Gagal memuat laporan'
            console.error(err)
        } finally {
            isLoading.value = false
        }
    }

    return {
        isLoading,
        error,
        summary,
        categoryBreakdown,
        trendData,
        fetchReportData
    }
}
