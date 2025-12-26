<script setup>
import { ref, computed, onMounted } from 'vue'
import { Search, Filter, Trash2 } from 'lucide-vue-next'
import { formatCurrency, formatDate, groupByDate } from '../utils/formatters'
import { useTransactions } from '../composables/useTransactions'
import { useCategories } from '../composables/useCategories'

const { transactions, fetchTransactions, deleteTransaction } = useTransactions()
const { categories, fetchCategories } = useCategories()

// State
const searchQuery = ref('')
const filterType = ref('all') // all, income, expense
const selectedMonth = ref(new Date().toISOString().slice(0, 7)) // YYYY-MM
const showFilters = ref(false)

// Initial fetch
onMounted(async () => {
  await fetchCategories()
  await loadTransactions()
})

const loadTransactions = async () => {
  const [year, month] = selectedMonth.value.split('-')
  const startDate = `${year}-${month}-01`
  const lastDay = new Date(year, month, 0).getDate()
  const endDate = `${year}-${month}-${lastDay}`
  
  const filters = {
    start_date: startDate,
    end_date: endDate,
    limit: 100 // Increase limit for monthly view
  }
  
  if (filterType.value !== 'all') {
    filters.type = filterType.value
  }
  
  await fetchTransactions(filters)
}

// Helper to get category details
const getCategoryDetails = (categoryId) => {
  const category = categories.value.find(c => c.id === categoryId)
  return category || { 
    name: 'Uncategorized', 
    icon: '❓', 
    color: '#94a3b8' 
  }
}

// Computed
const filteredTransactions = computed(() => {
  let result = [...transactions.value]
  
  // Filter by search query (Client-side)
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(t => {
      const category = getCategoryDetails(t.category_id)
      return category.name.toLowerCase().includes(query) ||
             (t.description && t.description.toLowerCase().includes(query))
    })
  }
  
  // Sort by date (newest first) -> Already sorted by backend but good to ensure
  result.sort((a, b) => new Date(b.date) - new Date(a.date))
  
  return result
})

const groupedTransactions = computed(() => {
  return groupByDate(filteredTransactions.value)
})

const sortedDates = computed(() => {
  return Object.keys(groupedTransactions.value).sort((a, b) => new Date(b) - new Date(a))
})

// Methods
const setFilter = (type) => {
  filterType.value = type
  loadTransactions()
}

const handleFilterChange = () => {
  loadTransactions()
}

const handleDelete = async (id) => {
  if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
    await deleteTransaction(id)
  }
}
</script>

<template>
  <div class="page transactions-page">
    <!-- Header -->
    <header class="page-header">
      <h1 class="page-title">Transaksi</h1>
        <button 
          class="btn-icon btn-ghost" 
          :class="{ active: showFilters }"
          @click="showFilters = !showFilters"
        >
          <Filter :size="18" />
        </button>
    </header>

    <div class="page-content">
      <!-- Search -->
      <div class="search-bar">
        <Search :size="22" class="search-icon" />
        <input
          type="text"
          class="search-input"
          v-model="searchQuery"
          placeholder="Cari transaksi..."
        />
      </div>

      <!-- Filter Tabs -->
      <div class="filters-container" v-if="showFilters">
        <div class="month-filter">
          <input 
            type="month" 
            v-model="selectedMonth"
            class="month-input"
            @change="handleFilterChange"
          />
        </div>

        <div class="filter-tabs">
          <button 
            :class="['filter-tab', { active: filterType === 'all' }]"
            @click="setFilter('all')"
          >
            Semua
          </button>
          <button 
            :class="['filter-tab', { active: filterType === 'income' }]"
            @click="setFilter('income')"
          >
            Pemasukan
          </button>
          <button 
            :class="['filter-tab', { active: filterType === 'expense' }]"
            @click="setFilter('expense')"
          >
            Pengeluaran
          </button>
        </div>
      </div>

      <!-- Transactions List -->
      <div class="transactions-list">
        <template v-if="sortedDates.length > 0">
          <div 
            v-for="date in sortedDates" 
            :key="date"
            class="date-group"
          >
            <div class="date-header">
              <span class="date-label">{{ formatDate(date, 'long') }}</span>
            </div>
            
            <div class="card">
              <div 
                v-for="transaction in groupedTransactions[date]" 
                :key="transaction.id"
                class="transaction-item"
              >
                <div 
                  class="transaction-icon" 
                  :style="{ backgroundColor: getCategoryDetails(transaction.category_id).color + '20' }"
                >
                  {{ getCategoryDetails(transaction.category_id).icon }}
                </div>
                <div class="transaction-info">
                  <span class="transaction-category">
                    {{ getCategoryDetails(transaction.category_id).name }}&nbsp;
                  </span>
                  <span class="transaction-date">
                    {{ transaction.description || 'Tidak ada catatan' }}
                  </span>
                </div>
                <div class="transaction-right">
                  <span :class="['transaction-amount', transaction.type]">
                    {{ transaction.type === 'income' ? '+' : '-' }}{{ formatCurrency(transaction.amount) }}
                  </span>
                  <button class="btn-delete" @click="handleDelete(transaction.id)">
                    <Trash2 :size="14" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </template>
        
        <div v-else class="empty-state">
          <p class="empty-state-title">Tidak ada transaksi</p>
          <p class="empty-state-text">
            {{ searchQuery ? 'Coba kata kunci lain' : 'Mulai catat transaksi pertamamu' }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.transactions-page {
  background: var(--bg-primary);
}

/* Search Bar */
.search-bar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  padding: var(--space-2) var(--space-3);
  margin-bottom: var(--space-4);
}

.search-icon {
  color: var(--text-tertiary);
}

.search-input {
  flex: 1;
  border: none;
  background: none;
  color: var(--text-primary);
  font-size: var(--font-size-base);
  outline: none;
}

.search-input::placeholder {
  color: var(--text-tertiary);
}


.btn-icon.active {
  background: var(--bg-secondary);
  color: var(--primary-600);
}

/* Filter Tabs */
.filters-container {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
}

.month-filter {
  display: flex;
}

.month-input {
  background: var(--bg-tertiary);
  border: 1px solid var(--border-light);
  color: var(--text-primary);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
  font-family: inherit;
  width: 100%;
}

.filter-tabs {
  display: flex;
  gap: var(--space-2);
}

.filter-tab {
  flex: 1;
  padding: var(--space-2) var(--space-3);
  background: var(--bg-tertiary);
  border: none;
  border-radius: var(--radius-lg);
  color: var(--text-secondary);
  font-weight: 500;
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.filter-tab.active {
  background: var(--primary-600);
  color: white;
}

/* Date Group */
.date-group {
  margin-bottom: var(--space-5);
}

.date-header {
  margin-bottom: var(--space-2);
}

.date-label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-secondary);
}

/* Transaction Right */
.transaction-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-1);
}

.btn-delete {
  background: none;
  border: none;
  color: var(--text-tertiary);
  padding: var(--space-1);
  cursor: pointer;
  opacity: 0;
  transition: all var(--transition-fast);
}

.transaction-item:hover .btn-delete {
  opacity: 1;
}

.btn-delete:hover {
  color: var(--expense);
}

.card {
  padding: var(--space-2);
}
</style>
