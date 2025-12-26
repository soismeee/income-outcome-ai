<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { User, Mail, Lock, Eye, EyeOff, UserPlus, Check } from 'lucide-vue-next'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { register, isLoading, error } = useAuth()

// Form state
const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const agreeTerms = ref(false)

// Password strength
const passwordStrength = ref(0)

const checkPasswordStrength = () => {
  let strength = 0
  const pwd = password.value
  
  if (pwd.length >= 8) strength++
  if (/[A-Z]/.test(pwd)) strength++
  if (/[a-z]/.test(pwd)) strength++
  if (/[0-9]/.test(pwd)) strength++
  if (/[^A-Za-z0-9]/.test(pwd)) strength++
  
  passwordStrength.value = strength
}

const strengthLabel = () => {
  if (passwordStrength.value <= 1) return 'Lemah'
  if (passwordStrength.value <= 3) return 'Sedang'
  return 'Kuat'
}

const strengthColor = () => {
  if (passwordStrength.value <= 1) return 'var(--expense)'
  if (passwordStrength.value <= 3) return 'var(--warning)'
  return 'var(--income)'
}

// Methods
const togglePassword = () => {
  showPassword.value = !showPassword.value
}

const toggleConfirmPassword = () => {
  showConfirmPassword.value = !showConfirmPassword.value
}

const handleRegister = async () => {
  if (!name.value || !email.value || !password.value || !confirmPassword.value) {
    // Local validation error could be set here
    return
  }
  
  if (password.value !== confirmPassword.value) {
     // Local error: Password tidak sama
    return
  }
  
  if (password.value.length < 8) {
     // Local error: Password minimal 8 karakter
    return
  }
  
  if (!agreeTerms.value) {
     // Local error: Anda harus menyetujui syarat & ketentuan
    return
  }
  
  const success = await register(name.value, email.value, password.value)
  
  if (success) {
    router.push('/')
  }
}

const goToLogin = () => {
  router.push('/login')
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-container">
      <!-- Logo & Header -->
      <div class="auth-header">
        <div class="logo">
          <div class="logo-icon">
            <span>T</span>
          </div>
          <h1 class="logo-text">TrackDuit</h1>
        </div>
        <p class="auth-subtitle">Buat akun baru</p>
      </div>

      <!-- Register Form -->
      <form class="auth-form" @submit.prevent="handleRegister">
        <!-- Error Message -->
        <div v-if="error" class="error-message">
          {{ error }}
        </div>

        <!-- Name Input -->
        <div class="input-group">
          <label class="input-label">Nama Lengkap</label>
          <div class="input-wrapper">
            <User :size="18" class="input-icon" />
            <input
              type="text"
              class="input"
              v-model="name"
              placeholder="Masukkan nama lengkap"
              autocomplete="name"
            />
          </div>
        </div>

        <!-- Email Input -->
        <div class="input-group">
          <label class="input-label">Email</label>
          <div class="input-wrapper">
            <Mail :size="18" class="input-icon" />
            <input
              type="email"
              class="input"
              v-model="email"
              placeholder="nama@email.com"
              autocomplete="email"
            />
          </div>
        </div>

        <!-- Password Input -->
        <div class="input-group">
          <label class="input-label">Password</label>
          <div class="input-wrapper">
            <Lock :size="18" class="input-icon" />
            <input
              :type="showPassword ? 'text' : 'password'"
              class="input"
              v-model="password"
              placeholder="Minimal 8 karakter"
              autocomplete="new-password"
              @input="checkPasswordStrength"
            />
            <button 
              type="button" 
              class="input-action"
              @click="togglePassword"
            >
              <EyeOff v-if="showPassword" :size="18" />
              <Eye v-else :size="18" />
            </button>
          </div>
          
          <!-- Password Strength -->
          <div v-if="password" class="password-strength">
            <div class="strength-bars">
              <div 
                v-for="i in 5" 
                :key="i"
                :class="['strength-bar', { active: i <= passwordStrength }]"
                :style="{ backgroundColor: i <= passwordStrength ? strengthColor() : '' }"
              ></div>
            </div>
            <span class="strength-label" :style="{ color: strengthColor() }">
              {{ strengthLabel() }}
            </span>
          </div>
        </div>

        <!-- Confirm Password Input -->
        <div class="input-group">
          <label class="input-label">Konfirmasi Password</label>
          <div class="input-wrapper">
            <Lock :size="18" class="input-icon" />
            <input
              :type="showConfirmPassword ? 'text' : 'password'"
              class="input"
              v-model="confirmPassword"
              placeholder="Ulangi password"
              autocomplete="new-password"
            />
            <button 
              type="button" 
              class="input-action"
              @click="toggleConfirmPassword"
            >
              <EyeOff v-if="showConfirmPassword" :size="18" />
              <Eye v-else :size="18" />
            </button>
          </div>
          
          <!-- Password Match Indicator -->
          <div v-if="confirmPassword" class="password-match">
            <template v-if="password === confirmPassword">
              <Check :size="14" class="text-income" />
              <span class="text-income">Password sama</span>
            </template>
            <template v-else>
              <span class="text-expense">Password tidak sama</span>
            </template>
          </div>
        </div>

        <!-- Terms Agreement -->
        <label class="checkbox-label terms">
          <input type="checkbox" v-model="agreeTerms" />
          <span class="checkmark"></span>
          Saya setuju dengan <button type="button" class="link-btn inline">Syarat & Ketentuan</button> dan <button type="button" class="link-btn inline">Kebijakan Privasi</button>
        </label>

        <!-- Submit Button -->
        <button 
          type="submit" 
          class="btn btn-primary btn-lg submit-btn"
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="spinner"></span>
          <template v-else>
            <UserPlus :size="18" />
            Daftar
          </template>
        </button>
      </form>

      <!-- Login Link -->
      <div class="auth-footer">
        <p>Sudah punya akun?</p>
        <button class="link-btn primary" @click="goToLogin">
          Masuk di sini
        </button>
      </div>
    </div>

    <!-- Decorative Background -->
    <div class="auth-bg">
      <div class="bg-circle circle-1"></div>
      <div class="bg-circle circle-2"></div>
      <div class="bg-circle circle-3"></div>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-5);
  position: relative;
  overflow: hidden;
  background: var(--bg-primary);
}

.auth-container {
  width: 100%;
  max-width: 400px;
  position: relative;
  z-index: 1;
}

/* Header */
.auth-header {
  text-align: center;
  margin-bottom: var(--space-6);
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.logo-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, var(--primary-500), var(--primary-700));
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: var(--font-size-2xl);
  font-weight: 700;
}

.logo-text {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  background: linear-gradient(135deg, var(--primary-500), var(--primary-700));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.auth-subtitle {
  color: var(--text-secondary);
  font-size: var(--font-size-base);
}

/* Form */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.error-message {
  padding: var(--space-3) var(--space-4);
  background: var(--expense-light);
  color: var(--expense-dark);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-sm);
  text-align: center;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.input-label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-secondary);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: var(--space-4);
  color: var(--text-tertiary);
  pointer-events: none;
}

.input-wrapper .input {
  padding-left: calc(var(--space-4) + 24px);
  padding-right: var(--space-4);
}

.input-action {
  position: absolute;
  right: var(--space-3);
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: var(--space-2);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color var(--transition-fast);
}

.input-action:hover {
  color: var(--text-primary);
}

/* Password Strength */
.password-strength {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  margin-top: var(--space-1);
}

.strength-bars {
  display: flex;
  gap: var(--space-1);
  flex: 1;
}

.strength-bar {
  height: 4px;
  flex: 1;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  transition: background-color var(--transition-fast);
}

.strength-label {
  font-size: var(--font-size-xs);
  font-weight: 500;
}

/* Password Match */
.password-match {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--font-size-xs);
  margin-top: var(--space-1);
}

/* Checkbox & Terms */
.checkbox-label {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  cursor: pointer;
  line-height: 1.4;
}

.checkbox-label input {
  width: 18px;
  height: 18px;
  accent-color: var(--primary-600);
  cursor: pointer;
  flex-shrink: 0;
  margin-top: 2px;
}

.link-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: color var(--transition-fast);
}

.link-btn:hover {
  color: var(--primary-600);
}

.link-btn.primary {
  color: var(--primary-600);
  font-weight: 500;
}

.link-btn.inline {
  color: var(--primary-600);
  text-decoration: underline;
  padding: 0;
}

/* Submit Button */
.submit-btn {
  width: 100%;
  margin-top: var(--space-2);
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Footer */
.auth-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  margin-top: var(--space-6);
}

.auth-footer p {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

/* Background Decorations */
.auth-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.5;
}

.circle-1 {
  width: 400px;
  height: 400px;
  background: linear-gradient(135deg, var(--primary-500), transparent);
  top: -200px;
  right: -100px;
  filter: blur(80px);
}

.circle-2 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, var(--primary-600), transparent);
  bottom: -100px;
  left: -100px;
  filter: blur(60px);
}

.circle-3 {
  width: 200px;
  height: 200px;
  background: linear-gradient(135deg, var(--income), transparent);
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  filter: blur(100px);
  opacity: 0.3;
}
</style>
