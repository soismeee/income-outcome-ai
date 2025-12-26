<script setup>
import { ref, onMounted, computed, reactive } from 'vue'
import { Plus, Edit2, Trash2, X, Check } from 'lucide-vue-next'
import { useCategories } from '../composables/useCategories'

const { categories, fetchCategories, addCategory, updateCategory, deleteCategory } = useCategories()

const activeTab = ref('expense')
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = reactive({
  name: '',
  icon: '',
  color: '#94a3b8',
  type: 'expense'
})

const tabs = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' }
]

const availableIcons = ['🍽️', '🚗', '🛒', '📄', '🎬', '💊', '📚', '📦', '💰', '🎁', '📈', '💻', '💵', '🏠', '🐕', '✈️', '🎮', '👕', '🔧', '⛽']
const availableColors = ['#ef4444', '#f97316', '#eab308', '#8b5cf6', '#ec4899', '#06b6d4', '#3b82f6', '#64748b', '#10b981', '#14b8a6']

onMounted(() => {
  fetchCategories()
})

const currentCategories = computed(() => {
  return categories.value.filter(c => c.type === activeTab.value)
})

const resetForm = () => {
  form.name = ''
  form.icon = availableIcons[0]
  form.color = availableColors[0]
  form.type = activeTab.value
  isEditing.value = false
  editingId.value = null
}

const openAddModal = () => {
  resetForm()
  form.type = activeTab.value
  showModal.value = true
}

const openEditModal = (category) => {
  if (category.is_default) {
    alert('Kategori bawaan tidak dapat diedit')
    return
  }
  form.name = category.name
  form.icon = category.icon
  form.color = category.color
  form.type = category.type
  isEditing.value = true
  editingId.value = category.id
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  resetForm()
}

const handleSubmit = async () => {
  if (!form.name || !form.icon) return

  try {
    if (isEditing.value) {
      await updateCategory(editingId.value, { ...form })
    } else {
      await addCategory({ ...form })
    }
    closeModal()
  } catch (error) {
    alert(error.message)
  }
}

const handleDelete = async (category) => {
  if (category.is_default) {
    alert('Kategori bawaan tidak dapat dihapus')
    return
  }
  
  if (confirm('Hapus kategori ini?')) {
    try {
      await deleteCategory(category.id)
    } catch (error) {
      alert(error.message)
    }
  }
}
</script>

<template>
  <div class="page categories-page">
    <!-- Header -->
    <header class="page-header">
      <h1 class="page-title">Kategori</h1>
      <button class="btn btn-primary btn-icon" @click="openAddModal">
        <Plus :size="20" />
      </button>
    </header>

    <div class="page-content">
      <!-- Tabs -->
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          :class="['tab', { active: activeTab === tab.value }]"
          @click="activeTab = tab.value"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Categories Grid -->
      <div class="categories-grid">
        <div 
          v-for="category in currentCategories" 
          :key="category.id"
          class="category-card"
        >
          <div 
            class="category-icon-large"
            :style="{ backgroundColor: category.color + '20' }"
          >
            {{ category.icon }}
          </div>
          <span class="category-name">{{ category.name }}</span>
          
          <!-- Actions (only for non-default categories) -->
          <div v-if="!category.is_default" class="category-actions">
            <button class="btn-action" @click.stop="openEditModal(category)">
              <Edit2 :size="14" />
            </button>
            <button class="btn-action delete" @click.stop="handleDelete(category)">
              <Trash2 :size="14" />
            </button>
          </div>
        </div>

        <!-- Add New Category Card -->
        <div class="category-card add-new" @click="openAddModal">
          <Plus :size="24" />
          <span class="category-name">Tambah Baru</span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title">{{ isEditing ? 'Edit Kategori' : 'Tambah Kategori' }}</h3>
          <button class="btn-close" @click="closeModal">
            <X :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="modal-form">
          <div class="form-group">
            <label class="form-label">Nama Kategori</label>
            <input 
              type="text" 
              v-model="form.name" 
              class="form-input" 
              placeholder="Contoh: Belanja"
              required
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
  </div>
</template>

<style scoped>
.categories-page {
  background: var(--bg-primary);
}

/* Tabs */
.tabs {
  display: flex;
  gap: var(--space-2);
  margin-bottom: var(--space-5);
}

.tab {
  flex: 1;
  padding: var(--space-3);
  background: var(--bg-tertiary);
  border: none;
  border-radius: var(--radius-lg);
  color: var(--text-secondary);
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.tab.active {
  background: var(--primary-600);
  color: white;
}

/* Categories Grid */
.categories-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-4);
}

.category-card {
  background: var(--card-bg);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  border: 1px solid var(--border-light);
  transition: all var(--transition-fast);
  position: relative;
}

.category-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.category-icon-large {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-2xl);
}

.category-name {
  font-weight: 500;
  color: var(--text-primary);
  text-align: center;
}

.category-actions {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  display: flex;
  gap: var(--space-1);
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.category-card:hover .category-actions {
  opacity: 1;
}

.btn-action {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-md);
  background: var(--bg-tertiary);
  border: none;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn-action:hover {
  background: var(--primary-100);
  color: var(--primary-600);
}

.btn-action.delete:hover {
  background: var(--expense-light);
  color: var(--expense);
}

/* Add New Card */
.add-new {
  border: 2px dashed var(--border-color);
  background: transparent;
  cursor: pointer;
  color: var(--text-tertiary);
}

.add-new:hover {
  border-color: var(--primary-500);
  color: var(--primary-500);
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
</style>
