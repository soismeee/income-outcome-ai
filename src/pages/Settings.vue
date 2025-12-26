<script setup>
import { inject, computed, ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { 
  ChevronRight, 
  Sun, 
  Moon, 
  FolderOpen, 
  Wallet, 
  Target, 
  Download, 
  Upload, 
  Info,
  User,
  LogOut,
  X
} from 'lucide-vue-next'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { theme, toggleTheme } = inject('theme')
const { user, updateProfile } = useAuth()

const isDark = computed(() => theme.value === 'dark')

const showProfileModal = ref(false)
const profileForm = reactive({
  name: '',
  email: '',
  password: ''
})
const confirmPassword = ref('')
const isSubmitting = ref(false)

const openProfileModal = () => {
  profileForm.name = user.value?.name || ''
  profileForm.email = user.value?.email || ''
  profileForm.password = ''
  confirmPassword.value = ''
  showProfileModal.value = true
}

const closeProfileModal = () => {
  showProfileModal.value = false
}

const handleUpdateProfile = async () => {
  if (profileForm.password && profileForm.password !== confirmPassword.value) {
    alert('Konfirmasi password tidak cocok')
    return
  }
  
  isSubmitting.value = true
  
  const payload = {
    name: profileForm.name,
    email: profileForm.email
  }
  
  if (profileForm.password) {
    payload.password = profileForm.password
  }
  
  const success = await updateProfile(payload)
  
  isSubmitting.value = false
  
  if (success) {
    alert('Profil berhasil diperbarui')
    closeProfileModal()
  } else {
    alert('Gagal memperbarui profil')
  }
}

const menuItems = [
  { 
    icon: FolderOpen, 
    label: 'Kelola Kategori', 
    description: 'Tambah atau edit kategori',
    path: '/categories'
  },
  { 
    icon: Wallet, 
    label: 'Budget', 
    description: 'Atur budget per kategori',
    path: '/budget'
  },
  { 
    icon: Target, 
    label: 'Tujuan Keuangan', 
    description: 'Track target tabungan',
    path: '/goals'
  }
]

const dataItems = [
  { 
    icon: Download, 
    label: 'Export Data', 
    description: 'Export ke CSV atau PDF'
  },
  { 
    icon: Upload, 
    label: 'Import Data', 
    description: 'Import dari file'
  }
]

const navigateTo = (path) => {
  if (path) {
    router.push(path)
  }
}

const handleLogout = () => {
  localStorage.removeItem('trackduit_user')
  router.push('/login')
}
</script>

<template>
  <div class="page settings-page">
    <!-- Header -->
    <header class="page-header">
      <h1 class="page-title">Pengaturan</h1>
    </header>

    <div class="page-content">
      <!-- Theme Toggle -->
      <div class="card theme-card">
        <div class="theme-info">
          <div class="theme-icon">
            <Moon v-if="isDark" :size="24" />
            <Sun v-else :size="24" />
          </div>
          <div class="theme-text">
            <span class="theme-label">Mode Tampilan</span>
            <span class="theme-value">{{ isDark ? 'Gelap' : 'Terang' }}</span>
          </div>
        </div>
        <button 
          :class="['switch', { active: isDark }]"
          @click="toggleTheme"
        >
          <span class="switch-thumb"></span>
        </button>
      </div>

      <!-- User Profile Section -->
      <section class="section">
        <h3 class="section-title">Profil Pengguna</h3>
        <div class="card profile-card">
          <div class="profile-header">
            <div class="profile-avatar">
              <User :size="32" />
            </div>
            <div class="profile-info">
              <h2 class="profile-name">{{ user?.name }}</h2>
              <p class="profile-email">{{ user?.email }}</p>
            </div>
          </div>
          <button class="btn btn-outline btn-sm btn-edit-profile" @click="openProfileModal">
            Edit Profil
          </button>
        </div>
      </section>

      <!-- Menu Section -->
      <section class="section">
        <h3 class="section-title">Pengaturan Umum</h3>
        <div class="card menu-card">
          <button 
            v-for="item in menuItems" 
            :key="item.label"
            class="menu-item"
            @click="navigateTo(item.path)"
          >
            <div class="menu-icon">
              <component :is="item.icon" :size="20" />
            </div>
            <div class="menu-info">
              <span class="menu-label">{{ item.label }}</span>
              <span class="menu-description">{{ item.description }}</span>
            </div>
            <ChevronRight :size="18" class="menu-arrow" />
          </button>
        </div>
      </section>

      <!-- Data Section -->
      <section class="section">
        <h3 class="section-title">Data & Backup</h3>
        <div class="card menu-card">
          <button 
            v-for="item in dataItems" 
            :key="item.label"
            class="menu-item"
          >
            <div class="menu-icon">
              <component :is="item.icon" :size="20" />
            </div>
            <div class="menu-info">
              <span class="menu-label">{{ item.label }}</span>
              <span class="menu-description">{{ item.description }}</span>
            </div>
            <ChevronRight :size="18" class="menu-arrow" />
          </button>
        </div>
      </section>

      <!-- About -->
      <section class="section">
        <div class="card menu-card">
          <button class="menu-item">
            <div class="menu-icon">
              <Info :size="20" />
            </div>
            <div class="menu-info">
              <span class="menu-label">Tentang TrackDuit</span>
              <span class="menu-description">Versi 1.0.0</span>
            </div>
            <ChevronRight :size="18" class="menu-arrow" />
          </button>
        </div>
      </section>

      <!-- Logout -->
      <section class="section">
        <button class="btn btn-logout" @click="handleLogout">
          <LogOut :size="18" />
          Keluar dari Akun
        </button>
      </section>

      <!-- Footer -->
      <div class="settings-footer">
        <p>Made with ❤️ for better financial health</p>
      </div>
    </div>

    <!-- Edit Profile Modal -->
    <div v-if="showProfileModal" class="modal-overlay" @click.self="closeProfileModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 class="modal-title">Edit Profil</h3>
          <button class="btn-close" @click="closeProfileModal">
            <X :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleUpdateProfile" class="modal-form">
          <div class="form-group">
            <label class="form-label">Nama Lengkap</label>
            <input 
              type="text" 
              v-model="profileForm.name" 
              class="form-input" 
              placeholder="Nama Anda"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label">Email</label>
            <input 
              type="email" 
              v-model="profileForm.email" 
              class="form-input" 
              placeholder="email@example.com"
              required
            />
          </div>

          <div class="divider">
            <span>Ubah Password (Opsional)</span>
          </div>

          <div class="form-group">
            <label class="form-label">Password Baru</label>
            <input 
              type="password" 
              v-model="profileForm.password" 
              class="form-input" 
              placeholder="Kosongkan jika tidak ingin mengubah"
              minlength="6"
            />
          </div>

          <div class="form-group" v-if="profileForm.password">
            <label class="form-label">Konfirmasi Password Baru</label>
            <input 
              type="password" 
              v-model="confirmPassword" 
              class="form-input" 
              placeholder="Ulangi password baru"
            />
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="closeProfileModal">Batal</button>
            <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
              {{ isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  background: var(--bg-primary);
}

/* Theme Card */
.theme-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  margin-bottom: var(--space-5);
}

.theme-info {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.theme-icon {
  width: 44px;
  height: 44px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-500);
}

.theme-text {
  display: flex;
  flex-direction: column;
}

.theme-label {
  font-weight: 500;
  color: var(--text-primary);
}

.theme-value {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

/* Profile Card */
.profile-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4);
}

.profile-header {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.profile-avatar {
  width: 50px;
  height: 50px;
  background: var(--primary-100);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-600);
}

.profile-info {
  display: flex;
  flex-direction: column;
}

.profile-name {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.profile-email {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin: 0;
}

.btn-edit-profile {
  font-size: var(--font-size-sm);
}

.btn-outline {
  background: transparent;
  border: 1px solid var(--primary-500);
  color: var(--primary-600);
}

.btn-outline:hover {
  background: var(--primary-50);
}

[data-theme="dark"] .btn-outline {
  color: var(--primary-400);
  border-color: var(--primary-400);
}

[data-theme="dark"] .btn-outline:hover {
  background: rgba(124, 58, 237, 0.1);
}

/* Switch */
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

/* Menu Card */
.menu-card {
  padding: 0;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  border-bottom: 1px solid var(--border-light);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:hover {
  background: var(--bg-tertiary);
}

.menu-icon {
  width: 40px;
  height: 40px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
}

.menu-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.menu-label {
  font-weight: 500;
  color: var(--text-primary);
}

.menu-description {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.menu-arrow {
  color: var(--text-tertiary);
}

/* Footer */
.settings-footer {
  text-align: center;
  padding: var(--space-6) 0;
  color: var(--text-tertiary);
  font-size: var(--font-size-sm);
}

/* Logout Button */
.btn-logout {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-4);
  background: var(--expense-light);
  color: var(--expense-dark);
  border: none;
  border-radius: var(--radius-xl);
  font-weight: 500;
  font-size: var(--font-size-base);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn-logout:hover {
  background: var(--expense);
  color: white;
}

/* Modal CSS (Shared mostly) */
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
  width: 100%;
  padding: var(--space-3);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-lg);
  color: var(--text-primary);
  outline: none;
  font-family: inherit;
  font-size: var(--font-size-base);
  box-sizing: border-box;
}

.form-input:focus {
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

.divider {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--text-secondary);
  font-size: var(--font-size-xs);
  margin: var(--space-1) 0;
}

.divider::before, .divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border-light);
}
</style>
