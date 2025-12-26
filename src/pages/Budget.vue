<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { Plus, AlertCircle, CheckCircle, Edit2, Trash2, X } from 'lucide-vue-next'
import { formatCurrency, calculatePercentage } from '../utils/formatters'
import { useBudgets } from '../composables/useBudgets'
import { useCategories } from '../composables/useCategories'
import CurrencyInput from '../components/CurrencyInput.vue'

const { budgets, fetchBudgets, upsertBudget, deleteBudget } = useBudgets()
const { categories, fetchCategories } = useCategories()

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = reactive({
  category_id: '',
  monthly_limit: 0
})

onMounted(async () => {
  await fetchCategories('expense') // Only expense categories needed for budget
  await fetchBudgets()
})

// Computed
const budgetData = computed(() => {
  return budgets.value.map(budget => {
    // API response already includes category_name, category_icon, category_color, and spent
    const spent = parseFloat(budget.spent) || 0
    const limit = parseFloat(budget.monthly_limit)
    const percentage = calculatePercentage(spent, limit)
    
    let status = 'normal'
    if (percentage >= 100) status = 'exceeded'
    else if (percentage >= 80) status = 'warning'
    
    return {
      ...budget,
      limit,
      spent,
      category: {
        name: budget.category_name,
        icon: budget.category_icon,
        color: budget.category_color
      },
      percentage: Math.min(percentage, 100),
      remaining: Math.max(limit - spent, 0),
      status
    }
  })
})

const totalBudget = computed(() => budgetData.value.reduce((sum, b) => sum + b.limit, 0))
const totalSpent = computed(() => budgetData.value.reduce((sum, b) => sum + b.spent, 0))

// Modal Methods
const resetForm = () => {
  form.category_id = ''
  form.monthly_limit = 0
  isEditing.value = false
  editingId.value = null
}

const openAddModal = () => {
  resetForm()
  // Default to first category if available
  if (categories.value.length > 0) {
    form.category_id = categories.value[0].id
  }
  showModal.value = true
}

const openEditModal = (budget) => {
  form.category_id = budget.category_id
  form.monthly_limit = budget.monthly_limit
  isEditing.value = true
  editingId.value = budget.id
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  resetForm()
}

const handleSubmit = async () => {
  if (!form.category_id || form.monthly_limit <= 0) return

  try {
    const budgetPayload = {
      category_id: form.category_id,
      monthly_limit: form.monthly_limit
      // default to current month/year handled by backend/composable if not sent
    }
    
    await upsertBudget(budgetPayload)
    // Refresh to update UI
    await fetchBudgets()
    closeModal()
  } catch (error) {
    alert(error.message)
  }
}

const handleDelete = async (id) => {
  if (confirm('Hapus budget ini?')) {
    try {
      await deleteBudget(id)
    } catch (error) {
      alert(error.message)
    }
  }
}
</script>

<template>
  <div class="page budget-page">
    <!-- Header -->
    <header class="page-header">
      <h1 class="page-title">Budget</h1>
      <button class="btn btn-primary btn-icon" @click="openAddModal">
        <Plus :size="20" />
      </button>
    </header>

    <div class="page-content">
      <!-- Summary Card -->
      <div class="card summary-card">
        <div class="summary-row">
          <div class="summary-item">
            <span class="summary-label">Total Budget</span>
            <span class="summary-value">{{ formatCurrency(totalBudget) }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">Terpakai</span>
            <span class="summary-value text-expense">{{ formatCurrency(totalSpent) }}</span>
          </div>
        </div>
        <div class="overall-progress">
          <div class="progress-bar">
            <div 
              class="progress-fill"
              :style="{ width: calculatePercentage(totalSpent, totalBudget) + '%' }"
              :class="{ warning: calculatePercentage(totalSpent, totalBudget) >= 80 }"
            ></div>
          </div>
          <span class="progress-text">{{ calculatePercentage(totalSpent, totalBudget) }}% dari budget bulanan</span>
        </div>
      </div>

      <!-- Budget List -->
      <div class="budget-list">
        <div 
          v-for="budget in budgetData" 
          :key="budget.id"
          :class="['card budget-card', budget.status]"
        >
          <div class="budget-header">
            <div class="budget-category">
              <span 
                class="budget-icon"
                :style="{ backgroundColor: budget.category?.color + '20' }"
              >
                {{ budget.category?.icon }}
              </span>
              <span class="budget-name">{{ budget.category?.name }}</span>
            </div>
            <div class="budget-actions">
              <div class="budget-status-icon">
                <AlertCircle v-if="budget.status === 'exceeded'" :size="18" class="text-expense" />
                <AlertCircle v-else-if="budget.status === 'warning'" :size="18" class="text-warning" />
                <CheckCircle v-else :size="18" class="text-income" />
              </div>
              <button class="btn-icon-sm" @click="openEditModal(budget)">
                <Edit2 :size="14" />
              </button>
              <button class="btn-icon-sm delete" @click="handleDelete(budget.id)">
                <Trash2 :size="14" />
              </button>
            </div>
          </div>

          <div class="budget-amounts">
            <div class="budget-spent">
              <span class="amount-value">{{ formatCurrency(budget.spent) }}</span>
              <span class="amount-label">terpakai</span>
            </div>
            <div class="budget-limit">
              <span class="amount-value">{{ formatCurrency(budget.limit) }}</span>
              <span class="amount-label">budget</span>
            </div>
          </div>

          <div class="budget-progress">
            <div class="progress-bar">
              <div 
                class="progress-fill"
                :style="{ 
                  width: budget.percentage + '%',
                  backgroundColor: budget.status === 'exceeded' ? 'var(--expense)' : 
                                   budget.status === 'warning' ? 'var(--warning)' : 
                                   budget.category?.color
                }"
              ></div>
            </div>
          </div>

          <div class="budget-footer">
            <span v-if="budget.status === 'exceeded'" class="status-text danger">
              Melebihi budget {{ formatCurrency(budget.spent - budget.limit) }}
            </span>
            <span v-else class="status-text">
              Sisa {{ formatCurrency(budget.remaining) }}
            </span>
          </div>
        </div>
        
        <!-- Empty State -->
        <div v-if="budgetData.length === 0" class="empty-state">
          <p class="empty-state-text">Belum ada budget yang diatur</p>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title">{{ isEditing ? 'Edit Budget' : 'Tambah Budget' }}</h3>
          <button class="btn-close" @click="closeModal">
            <X :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="modal-form">
          <div class="form-group">
            <label class="form-label">Kategori</label>
            <select v-model="form.category_id" class="form-select" required :disabled="isEditing">
              <option disabled value="">Pilih Kategori</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                {{ cat.icon }} {{ cat.name }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Batasan Bulanan</label>
            <CurrencyInput 
              v-model="form.monthly_limit" 
              placeholder="Rp 0"
            />
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn btn-primary">{{ isEditing ? 'Simpan' : 'Tambah' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.budget-page {
  background: var(--bg-primary);
}

/* Summary Card */
.summary-card {
  margin-bottom: var(--space-5);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--space-4);
}

.summary-item {
  display: flex;
  flex-direction: column;
}

.summary-label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.summary-value {
  font-size: var(--font-size-xl);
  font-weight: 700;
}

.overall-progress {
  text-align: center;
}

.progress-bar {
  height: 8px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  overflow: hidden;
  margin-bottom: var(--space-2);
}

.progress-fill {
  height: 100%;
  background: var(--primary-500);
  border-radius: var(--radius-full);
  transition: width var(--transition-slow);
}

.progress-fill.warning {
  background: var(--warning);
}

.progress-text {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

/* Budget Card */
.budget-card {
  margin-bottom: var(--space-3);
}

.budget-card.exceeded {
  border-left: 4px solid var(--expense);
}

.budget-card.warning {
  border-left: 4px solid var(--warning);
}

.budget-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-3);
}

.budget-category {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.budget-icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-lg);
}

.budget-name {
  font-weight: 600;
}

.budget-amounts {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--space-3);
}

.budget-spent, .budget-limit {
  display: flex;
  flex-direction: column;
}

.amount-value {
  font-weight: 600;
  font-size: var(--font-size-base);
}

.amount-label {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.budget-progress {
  margin-bottom: var(--space-2);
}

.budget-footer {
  display: flex;
  justify-content: flex-end;
}

.status-text {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.status-text.danger {
  color: var(--expense);
  font-weight: 500;
}

.budget-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.btn-icon-sm {
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 4px;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.btn-icon-sm:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.btn-icon-sm.delete:hover {
  color: var(--expense);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: var(--space-4);
  backdrop-filter: blur(4px);
}

.modal-content {
  background: var(--card-bg);
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-light);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
}

.btn-close {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
}

.modal-form {
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.form-label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-secondary);
}

.form-input, .form-select {
  width: 100%;
  padding: var(--space-3);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  color: var(--text-primary);
  outline: none;
  font-family: inherit;
  font-size: var(--font-size-base);
  box-sizing: border-box; /* Critical for correct width */
}

.form-select {
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 1.25rem;
  padding-right: 2.5rem;
}

.form-input:focus, .form-select:focus {
  border-color: var(--primary-500);
  background: var(--bg-secondary);
}

.modal-actions {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-2);
}

.modal-actions .btn {
  flex: 1;
}

.empty-state {
  text-align: center;
  padding: var(--space-5);
  color: var(--text-tertiary);
  font-size: var(--font-size-sm);
}
</style>
