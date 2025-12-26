<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Check, Calendar, FileText, RefreshCw } from 'lucide-vue-next'
import { formatCurrency, formatNumber, parseFormattedNumber } from '../utils/formatters'
import { useTransactions } from '../composables/useTransactions'
import { useCategories } from '../composables/useCategories'

const router = useRouter()
const { addTransaction } = useTransactions()
const { categories, fetchCategories } = useCategories()

// Form state
const transactionType = ref('expense')
const amount = ref('')
const selectedCategory = ref('')
const date = ref(new Date().toISOString().split('T')[0])
const description = ref('')
const isRecurring = ref(false)
const isLoading = ref(false)

// Initial fetch
onMounted(() => {
  fetchCategories()
})

// Computed
const displayAmount = computed(() => {
  if (!amount.value) return 'Rp 0'
  return formatCurrency(parseFormattedNumber(amount.value))
})

const currentCategories = computed(() => {
  return categories.value.filter(c => c.type === transactionType.value)
})

const isValid = computed(() => {
  return parseFormattedNumber(amount.value) > 0 && selectedCategory.value
})

// Methods
const setType = (type) => {
  transactionType.value = type
  selectedCategory.value = ''
}

const selectCategory = (categoryId) => {
  selectedCategory.value = categoryId
}

const handleAmountInput = (e) => {
  // Only allow numbers
  const value = e.target.value.replace(/\D/g, '')
  amount.value = value
}

const handleSubmit = async () => {
  if (!isValid.value) return

  isLoading.value = true
  
  try {
    const transaction = {
      type: transactionType.value,
      amount: parseFormattedNumber(amount.value),
      category_id: selectedCategory.value,
      date: date.value,
      description: description.value,
      is_recurring: isRecurring.value
    }
  
    await addTransaction(transaction)
    
    // Reset form and go back
    router.push('/')
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

const goBack = () => {
  router.back()
}

// Reset category when type changes
watch(transactionType, () => {
  selectedCategory.value = ''
})
</script>

<template>
  <div class="page add-transaction">
    <!-- Header -->
    <header class="page-header">
      <button class="btn-icon btn-ghost" @click="goBack">
        <ArrowLeft :size="24" />
      </button>
      <h1 class="page-title">Tambah Transaksi</h1>
      <div style="width: 40px"></div>
    </header>

    <div class="page-content">
      <!-- Type Toggle -->
      <div class="toggle-container">
        <div 
          :class="['toggle-slider', transactionType]"
        ></div>
        <button 
          :class="['toggle-option', { active: transactionType === 'income' }]"
          @click="setType('income')"
        >
          Pemasukan
        </button>
        <button 
          :class="['toggle-option', { active: transactionType === 'expense' }]"
          @click="setType('expense')"
        >
          Pengeluaran
        </button>
      </div>

      <!-- Amount Input -->
      <div class="amount-section">
        <label class="input-label">Nominal</label>
        <input
          type="text"
          inputmode="numeric"
          class="input input-amount"
          :class="transactionType"
          :value="displayAmount"
          @input="handleAmountInput"
          placeholder="Rp 0"
        />
      </div>

      <!-- Categories -->
      <div class="input-group">
        <label class="input-label">Kategori</label>
        <div class="category-grid">
          <button
            v-for="category in currentCategories"
            :key="category.id"
            :class="['category-item', { active: selectedCategory === category.id }]"
            @click="selectCategory(category.id)"
          >
            <span 
              class="category-icon" 
              :style="{ backgroundColor: category.color + '20' }"
            >
              {{ category.icon }}
            </span>
            <span class="category-name">{{ category.name }}</span>
          </button>
        </div>
      </div>

      <!-- Date -->
      <div class="input-group">
        <label class="input-label">
          <Calendar :size="14" />
          Tanggal
        </label>
        <input
          type="date"
          class="input"
          v-model="date"
        />
      </div>

      <!-- Description -->
      <div class="input-group">
        <label class="input-label">
          <FileText :size="14" />
          Catatan (Opsional)
        </label>
        <input
          type="text"
          class="input"
          v-model="description"
          placeholder="Tambahkan catatan..."
        />
      </div>

      <!-- Recurring Toggle -->
      <div class="recurring-toggle">
        <label class="recurring-label">
          <RefreshCw :size="16" />
          Transaksi Berulang
        </label>
        <button 
          :class="['switch', { active: isRecurring }]"
          @click="isRecurring = !isRecurring"
        >
          <span class="switch-thumb"></span>
        </button>
      </div>

      <!-- Submit Button -->
      <button 
        :class="['btn btn-lg btn-primary submit-btn', { disabled: !isValid }]"
        :disabled="!isValid"
        @click="handleSubmit"
      >
        <Check :size="20" />
        Simpan Transaksi
      </button>
    </div>
  </div>
</template>

<style scoped>
.add-transaction {
  background: var(--bg-primary);
}

.page-header {
  justify-content: space-between;
}

.page-header .page-title {
  font-size: var(--font-size-lg);
}

/* Amount Section */
.amount-section {
  margin: var(--space-6) 0;
  text-align: center;
}

.input-amount {
  color: var(--text-primary);
}

.input-amount.income {
  color: var(--income);
}

.input-amount.expense {
  color: var(--expense);
}

/* Category Grid */
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-3);
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  border: 2px solid transparent;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.category-item:hover {
  background: var(--bg-secondary);
}

.category-item.active {
  border-color: var(--primary-500);
  background: var(--primary-50);
}

[data-theme="dark"] .category-item.active {
  background: rgba(124, 58, 237, 0.15);
}

.category-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-xl);
}

.category-name {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  text-align: center;
}

.category-item.active .category-name {
  color: var(--primary-600);
  font-weight: 500;
}

/* Input group styling */
.input-group {
  margin-bottom: var(--space-5);
}

.input-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-2);
}

/* Recurring Toggle */
.recurring-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-6);
}

.recurring-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-weight: 500;
}

.switch {
  width: 48px;
  height: 28px;
  background: var(--gray-300);
  border-radius: var(--radius-full);
  padding: 2px;
  cursor: pointer;
  transition: background var(--transition-fast);
  border: none;
}

.switch.active {
  background: var(--primary-500);
}

.switch-thumb {
  display: block;
  width: 24px;
  height: 24px;
  background: white;
  border-radius: var(--radius-full);
  transition: transform var(--transition-fast);
  box-shadow: var(--shadow-sm);
}

.switch.active .switch-thumb {
  transform: translateX(20px);
}

/* Submit Button */
.submit-btn {
  width: 100%;
  margin-top: var(--space-4);
}

.submit-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
