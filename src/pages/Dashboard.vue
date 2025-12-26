<script setup>
import { inject, computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { TrendingUp, TrendingDown, ArrowRight, Wallet } from 'lucide-vue-next'
import { formatCurrency, formatDate, getCurrentMonthName } from '../utils/formatters'
import { useTransactions } from '../composables/useTransactions'
import { useCategories } from '../composables/useCategories'
import { useAuth } from '../composables/useAuth'
import api from '../services/api'

const router = useRouter()
const { transactions, fetchTransactions } = useTransactions()
const { categories, fetchCategories } = useCategories()
const { user } = useAuth()

// State for summary
const summary = ref({
  balance: 0,
  income: 0,
  expense: 0
})

onMounted(async () => {
  await Promise.all([
    fetchCategories(),
    fetchTransactions({ limit: 5 }), // Fetch only recent 5
    fetchSummary()
  ])
})

const fetchSummary = async () => {
  try {
    const response = await api.get('/reports/summary')
    summary.value = response.data.data
  } catch (error) {
    console.error('Error fetching summary:', error)
  }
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

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Selamat Pagi'
  if (hour < 15) return 'Selamat Siang'
  if (hour < 18) return 'Selamat Sore'
  return 'Selamat Malam'
})

const currentMonth = computed(() => getCurrentMonthName())

const recentTransactions = computed(() => {
  return transactions.value.slice(0, 5)
})

const goToTransactions = () => {
  router.push('/transactions')
}

const goToAdd = () => {
  router.push('/add')
}
</script>

<template>
  <div class="page dashboard">
    <!-- Header -->
    <header class="page-header">
      <div>
        <p class="greeting">{{ greeting }} {{ user.name }} 👋</p>
        <h1 class="page-title">Dashboard</h1>
      </div>
      <div class="header-actions">
        <button class="btn-icon btn-ghost">
          <Wallet :size="24" />
        </button>
      </div>
    </header>

    <div class="page-content">
      <!-- Balance Card -->
      <div class="card card-balance animate-slide-up">
        <div class="balance-header">
          <span class="balance-label">Total Saldo</span>
          <span class="balance-month">{{ currentMonth }}</span>
        </div>
        <h2 class="balance-amount">{{ formatCurrency(summary.balance) }}</h2>
        
        <div class="balance-stats">
          <div class="stat-item">
            <div class="stat-icon income">
              <TrendingUp :size="16" />
            </div>
            <div class="stat-info">
              <span class="stat-label">Pemasukan</span>
              <span class="stat-value">{{ formatCurrency(summary.income) }}</span>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-icon expense">
              <TrendingDown :size="16" />
            </div>
            <div class="stat-info">
              <span class="stat-label">Pengeluaran</span>
              <span class="stat-value">{{ formatCurrency(summary.expense) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="quick-actions animate-slide-up" style="animation-delay: 0.1s">
        <button class="quick-action income" @click="goToAdd">
          <TrendingUp :size="20" />
          <span>Pemasukan</span>
        </button>
        <button class="quick-action expense" @click="goToAdd">
          <TrendingDown :size="20" />
          <span>Pengeluaran</span>
        </button>
      </div>

      <!-- Recent Transactions -->
      <section class="section animate-slide-up" style="animation-delay: 0.2s">
        <div class="section-header">
          <h3 class="section-title">Transaksi Terakhir</h3>
          <button class="section-link" @click="goToTransactions">
            Lihat Semua
            <ArrowRight :size="14" />
          </button>
        </div>

        <div class="card transactions-card">
          <template v-if="recentTransactions.length > 0">
            <div 
              v-for="transaction in recentTransactions" 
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
                <span class="transaction-date">{{ formatDate(transaction.date, 'relative') }}</span>
              </div>
              <span :class="['transaction-amount', transaction.type]">
                {{ transaction.type === 'income' ? '+' : '-' }}{{ formatCurrency(transaction.amount) }}
              </span>
            </div>
          </template>
          <div v-else class="empty-state">
            <p class="empty-state-text">Belum ada transaksi</p>
            <button class="btn btn-primary" @click="goToAdd">
              Tambah Transaksi
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  background: var(--bg-primary);
}

.greeting {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-1);
}

.header-actions {
  display: flex;
  gap: var(--space-2);
}

/* Balance Card */
.balance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-2);
}

.balance-label {
  font-size: var(--font-size-sm);
  opacity: 0.8;
}

.balance-month {
  font-size: var(--font-size-xs);
  background: rgba(255,255,255,0.2);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-full);
}

.balance-amount {
  font-size: var(--font-size-3xl);
  font-weight: 700;
  margin-bottom: var(--space-5);
}

.balance-stats {
  display: flex;
  gap: var(--space-4);
}

.stat-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex: 1;
}

.stat-icon {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon.income {
  background: rgba(16, 185, 129, 0.3);
}

.stat-icon.expense {
  background: rgba(239, 68, 68, 0.3);
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: var(--font-size-xs);
  opacity: 0.8;
}

.stat-value {
  font-size: var(--font-size-sm);
  font-weight: 600;
}

/* Quick Actions */
.quick-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
  margin: var(--space-5) 0;
}

.quick-action {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-4);
  border-radius: var(--radius-xl);
  font-weight: 500;
  transition: all var(--transition-fast);
  cursor: pointer;
  border: none;
}

.quick-action.income {
  background: var(--income-light);
  color: var(--income-dark);
}

.quick-action.expense {
  background: var(--expense-light);
  color: var(--expense-dark);
}

.quick-action:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

/* Section */
.section-link {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  background: none;
  border: none;
  color: var(--primary-600);
  font-weight: 500;
  font-size: var(--font-size-sm);
  cursor: pointer;
}

.transactions-card {
  padding: var(--space-2);
}

.transactions-card .transaction-item:last-child {
  border-bottom: none;
}
</style>
