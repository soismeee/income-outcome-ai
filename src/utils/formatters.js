/**
 * Format number to Indonesian Rupiah
 * @param {number} amount 
 * @returns {string}
 */
export function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount)
}

/**
 * Format number with thousand separator
 * @param {number} num 
 * @returns {string}
 */
export function formatNumber(num) {
    return new Intl.NumberFormat('id-ID').format(num)
}

/**
 * Parse formatted string back to number
 * @param {string} str 
 * @returns {number}
 */
export function parseFormattedNumber(str) {
    return parseInt(str.replace(/\D/g, '')) || 0
}

/**
 * Format date to Indonesian locale
 * @param {string|Date} date 
 * @param {string} format - 'short', 'long', 'relative'
 * @returns {string}
 */
export function formatDate(date, format = 'short') {
    const d = new Date(date)
    const now = new Date()

    if (format === 'relative') {
        const diff = now - d
        const days = Math.floor(diff / (1000 * 60 * 60 * 24))

        if (days === 0) return 'Hari ini'
        if (days === 1) return 'Kemarin'
        if (days < 7) return `${days} hari lalu`
        if (days < 30) return `${Math.floor(days / 7)} minggu lalu`
        if (days < 365) return `${Math.floor(days / 30)} bulan lalu`
        return `${Math.floor(days / 365)} tahun lalu`
    }

    if (format === 'long') {
        return d.toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    }

    // short format
    return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    })
}

/**
 * Get current month name in Indonesian
 * @returns {string}
 */
export function getCurrentMonthName() {
    return new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
}

/**
 * Group transactions by date
 * @param {Array} transactions 
 * @returns {Object}
 */
export function groupByDate(transactions) {
    const groups = {}

    transactions.forEach(t => {
        const date = t.date
        if (!groups[date]) {
            groups[date] = []
        }
        groups[date].push(t)
    })

    return groups
}

/**
 * Calculate percentage
 * @param {number} value 
 * @param {number} total 
 * @returns {number}
 */
export function calculatePercentage(value, total) {
    if (total === 0) return 0
    return Math.round((value / total) * 100)
}
