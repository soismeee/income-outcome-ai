<script setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { Plus, Target, Calendar, TrendingUp, X, Edit2, Trash2, Check } from 'lucide-vue-next'
import { formatCurrency, formatDate, calculatePercentage } from '../utils/formatters'
import { useGoals } from '../composables/useGoals'
import CurrencyInput from '../components/CurrencyInput.vue'

const { goals, fetchGoals, addGoal, updateGoal, deleteGoal, addContribution } = useGoals()

const showModal = ref(false)
const showContributeModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const contributingId = ref(null)

const form = reactive({
  name: '',
  target_amount: 0,
  current_amount: 0,
  deadline: '',
  icon: '🎯',
  color: '#3b82f6'
})

const contributeForm = reactive({
  amount: 0
})

const availableIcons = ['🏠', '🚗', '✈️', '🎓', '💍', '👶', '💻', '📱', '🏥', '🛡️', '🏖️', '🏍️', '🎸', '📷', '🚲', '🎰', '🏦', '💎', '🎉', '🎯']
const availableColors = ['#ef4444', '#f97316', '#eab308', '#8b5cf6', '#ec4899', '#06b6d4', '#3b82f6', '#64748b', '#10b981', '#14b8a6']

onMounted(() => {
  fetchGoals()
})

// Computed
const goalsData = computed(() => {
  return goals.value.map(goal => {
    const targetAmount = parseFloat(goal.target_amount)
    const currentAmount = parseFloat(goal.current_amount)
    
    const percentage = calculatePercentage(currentAmount, targetAmount)
    const remaining = targetAmount - currentAmount
    
    let daysLeft = 0
    let monthlyTarget = 0
    
    if (goal.deadline) {
      daysLeft = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24))
      const monthsLeft = Math.ceil(daysLeft / 30)
      monthlyTarget = monthsLeft > 0 && remaining > 0 ? Math.ceil(remaining / monthsLeft) : 0
    }
    
    return {
      ...goal,
      targetAmount,
      currentAmount,
      percentage: Math.min(percentage, 100),
      remaining: Math.max(remaining, 0),
      daysLeft: Math.max(daysLeft, 0),
      monthlyTarget
    }
  })
})

const totalTarget = computed(() => goalsData.value.reduce((sum, g) => sum + g.targetAmount, 0))
const totalSaved = computed(() => goalsData.value.reduce((sum, g) => sum + g.currentAmount, 0))

// Modal Methods
const resetForm = () => {
  form.name = ''
  form.target_amount = 0
  form.current_amount = 0
  form.deadline = ''
  form.icon = availableIcons[0]
  form.color = availableColors[0]
  isEditing.value = false
  editingId.value = null
}

const openAddModal = () => {
  resetForm()
  showModal.value = true
}

const openEditModal = (goal) => {
  form.name = goal.name
  form.target_amount = goal.targetAmount
  form.current_amount = goal.currentAmount
  form.deadline = goal.deadline ? goal.deadline.split('T')[0] : ''
  form.icon = goal.icon
  form.color = goal.color
  isEditing.value = true
  editingId.value = goal.id
  showModal.value = true
}

const openContributeModal = (goal) => {
  contributingId.value = goal.id
  contributeForm.amount = 0
  showContributeModal.value = true
}

const closeModal = () => {
  showModal.value = false
  showContributeModal.value = false
  resetForm()
}

const handleSubmit = async () => {
  if (!form.name || form.target_amount <= 0) return

  try {
    const payload = {
      ...form,
      target_amount: parseFloat(form.target_amount),
      current_amount: parseFloat(form.current_amount)
    }

    if (isEditing.value) {
      await updateGoal(editingId.value, payload)
    } else {
      await addGoal(payload)
    }
    closeModal()
    fetchGoals() // Refresh
  } catch (error) {
    alert(error.message)
  }
}

const handleContribute = async () => {
  if (contributeForm.amount <= 0) return

  try {
    await addContribution(contributingId.value, parseFloat(contributeForm.amount))
    closeModal()
    fetchGoals() // Refresh
  } catch (error) {
    alert(error.message)
  }
}

const handleDelete = async (id) => {
  if (confirm('Hapus tujuan keuangan ini?')) {
    try {
      await deleteGoal(id)
      fetchGoals()
    } catch (error) {
      alert(error.message)
    }
  }
}
</script>

<template>
  <div class="page goals-page">
    <!-- Header -->
    <header class="page-header">
      <h1 class="page-title">Tujuan Keuangan</h1>
      <button class="btn btn-primary btn-icon" @click="openAddModal">
        <Plus :size="20" />
      </button>
    </header>

    <div class="page-content">
      <!-- Summary -->
      <div class="card summary-card">
        <div class="summary-icon">
          <Target :size="28" />
        </div>
        <div class="summary-info">
          <span class="summary-label">Total Terkumpul</span>
          <span class="summary-value">{{ formatCurrency(totalSaved) }}</span>
          <span class="summary-sub">dari {{ formatCurrency(totalTarget) }} target</span>
        </div>
        <div class="summary-progress">
          <svg class="progress-ring" width="60" height="60">
            <circle
              class="progress-ring-bg"
              cx="30"
              cy="30"
              r="24"
              fill="none"
              stroke="var(--bg-tertiary)"
              stroke-width="6"
            />
            <circle
              class="progress-ring-circle"
              cx="30"
              cy="30"
              r="24"
              fill="none"
              stroke="var(--primary-500)"
              stroke-width="6"
              :stroke-dasharray="150.8"
              :stroke-dashoffset="150.8 - (150.8 * calculatePercentage(totalSaved, totalTarget)) / 100"
              stroke-linecap="round"
            />
          </svg>
          <span class="progress-value">{{ calculatePercentage(totalSaved, totalTarget) }}%</span>
        </div>
      </div>

      <!-- Goals List -->
      <div class="goals-list">
        <div 
          v-for="goal in goalsData" 
          :key="goal.id"
          class="card goal-card"
        >
          <div class="goal-header">
            <div class="goal-icon" :style="{ backgroundColor: goal.color + '20' }">
              {{ goal.icon }}
            </div>
            <div class="goal-info">
              <h3 class="goal-name">{{ goal.name }}</h3>
              <div class="goal-deadline" v-if="goal.deadline">
                <Calendar :size="12" />
                <span>{{ formatDate(goal.deadline) }}</span>
                <span class="days-left">({{ goal.daysLeft }} hari lagi)</span>
              </div>
            </div>
            <div class="goal-actions-top">
              <button class="btn-icon-sm" @click="openEditModal(goal)">
                <Edit2 :size="14" />
              </button>
              <button class="btn-icon-sm delete" @click="handleDelete(goal.id)">
                <Trash2 :size="14" />
              </button>
            </div>
          </div>

          <div class="goal-progress">
            <div class="progress-header">
              <span class="progress-current">{{ formatCurrency(goal.currentAmount) }}</span>
              <span class="progress-target">{{ formatCurrency(goal.targetAmount) }}</span>
            </div>
            <div class="progress-bar">
              <div 
                class="progress-fill"
                :style="{ 
                  width: goal.percentage + '%',
                  backgroundColor: goal.color
                }"
              ></div>
            </div>
            <div class="progress-footer">
              <span class="progress-percentage">{{ goal.percentage }}% tercapai</span>
              <span class="progress-remaining">Kurang {{ formatCurrency(goal.remaining) }}</span>
            </div>
          </div>

          <div class="goal-suggestion" v-if="goal.remaining > 0 && goal.monthlyTarget > 0">
            <div class="suggestion-icon">
              <TrendingUp :size="14" />
            </div>
            <span class="suggestion-text">
              Tabung {{ formatCurrency(goal.monthlyTarget) }}/bulan untuk mencapai target
            </span>
          </div>

          <button class="btn btn-secondary btn-lg add-savings-btn" @click="openContributeModal(goal)">
            <Plus :size="18" />
            Tambah Tabungan
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="goals.length === 0" class="empty-state">
        <Target :size="48" class="empty-state-icon" />
        <h3 class="empty-state-title">Belum ada tujuan</h3>
        <p class="empty-state-text">Buat tujuan keuangan pertamamu</p>
        <button class="btn btn-primary" @click="openAddModal">
          <Plus :size="18" />
          Buat Tujuan
        </button>
      </div>
    </div>

    <!-- Main Modal (Add/Edit) -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title">{{ isEditing ? 'Edit Tujuan' : 'Tambah Tujuan' }}</h3>
          <button class="btn-close" @click="closeModal">
            <X :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="modal-form">
          <div class="form-group">
            <label class="form-label">Nama Tujuan</label>
            <input 
              type="text" 
              v-model="form.name" 
              class="form-input" 
              placeholder="Contoh: Liburan ke Bali"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label">Target Dana</label>
            <CurrencyInput 
              v-model="form.target_amount" 
              placeholder="Rp 0"
            />
          </div>

          <div class="form-group" v-if="!isEditing">
            <label class="form-label">Dana Saat Ini (Awal)</label>
            <CurrencyInput 
              v-model="form.current_amount" 
              placeholder="Rp 0"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Target Waktu (Opsional)</label>
            <input 
              type="date" 
              v-model="form.deadline" 
              class="form-input" 
            />
          </div>

          <div class="form-group">
            <label class="form-label">Ikon</label>
            <div class="icon-grid">
              <button 
                type="button"
                v-for="icon in availableIcons" 
                :key="icon"
                class="icon-option"
                :class="{ selected: form.icon === icon }"
                @click="form.icon = icon"
              >
                {{ icon }}
              </button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Warna</label>
            <div class="color-grid">
              <button 
                type="button"
                v-for="color in availableColors" 
                :key="color"
                class="color-option"
                :style="{ backgroundColor: color }"
                :class="{ selected: form.color === color }"
                @click="form.color = color"
              >
                <Check v-if="form.color === color" :size="16" class="color-check" />
              </button>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn btn-primary">{{ isEditing ? 'Simpan' : 'Tambah' }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Contribute Modal -->
    <div v-if="showContributeModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title">Tambah Tabungan</h3>
          <button class="btn-close" @click="closeModal">
            <X :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleContribute" class="modal-form">
          <div class="form-group">
            <label class="form-label">Jumlah Tabungan</label>
            <CurrencyInput 
              v-model="contributeForm.amount" 
              placeholder="Rp 0"
            />
            <span class="input-hint">Jumlah ini akan ditambahkan ke dana terkumpul.</span>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.goals-page {
  background: var(--bg-primary);
}

/* Summary Card */
.summary-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}

.summary-icon {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, var(--primary-500), var(--primary-700));
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.summary-info {
  flex: 1;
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

.summary-sub {
  font-size: var(--font-size-xs);
  color: var(--text-tertiary);
}

.summary-progress {
  position: relative;
}

.progress-ring {
  transform: rotate(-90deg);
}

.progress-value {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: var(--font-size-sm);
  font-weight: 600;
}

/* Goal Card */
.goal-card {
  margin-bottom: var(--space-4);
}

.goal-header {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.goal-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-2xl);
}

.goal-info {
  flex: 1;
}

.goal-name {
  font-size: var(--font-size-lg);
  font-weight: 600;
  margin-bottom: var(--space-1);
}

.goal-deadline {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.days-left {
  color: var(--text-tertiary);
}

/* Goal Progress */
.goal-progress {
  margin-bottom: var(--space-4);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--space-2);
}

.progress-current {
  font-weight: 600;
  color: var(--text-primary);
}

.progress-target {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.progress-bar {
  height: 10px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  overflow: hidden;
  margin-bottom: var(--space-2);
}

.progress-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width var(--transition-slow);
}

.progress-footer {
  display: flex;
  justify-content: space-between;
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

/* Suggestion */
.goal-suggestion {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3);
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-4);
}

.suggestion-icon {
  color: var(--income);
}

.suggestion-text {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

/* Add Savings Button */
.add-savings-btn {
  width: 100%;
}

.goal-actions-top {
  display: flex;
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

/* Modal Styles */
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

.form-input {
  padding: var(--space-3);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  color: var(--text-primary);
  outline: none;
}

.form-input:focus {
  border-color: var(--primary-500);
}

.input-hint {
  font-size: var(--font-size-xs);
  color: var(--text-tertiary);
}

/* Icon Grid */
.icon-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--space-2);
}

.icon-option {
  aspect-ratio: 1;
  background: var(--bg-tertiary);
  border: 1px solid transparent;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-xl);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.icon-option:hover {
  background: var(--bg-secondary);
}

.icon-option.selected {
  background: var(--primary-100);
  border-color: var(--primary-500);
}

/* Color Grid */
.color-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--space-3);
}

.color-option {
  width: 100%;
  aspect-ratio: 1;
  border-radius: var(--radius-full);
  border: 2px solid transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.color-option.selected {
  border-color: var(--text-primary);
}

.color-check {
  color: white;
  filter: drop-shadow(0 0 2px rgba(0,0,0,0.5));
}

.modal-actions {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-2);
}

.modal-actions .btn {
  flex: 1;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-6) var(--space-4);
  text-align: center;
  gap: var(--space-3);
  margin-top: var(--space-6);
}

.empty-state-icon {
  color: var(--text-tertiary);
  margin-bottom: var(--space-2);
}

.empty-state-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-primary);
}

.empty-state-text {
  color: var(--text-secondary);
  max-width: 200px;
  line-height: 1.5;
}
</style>
