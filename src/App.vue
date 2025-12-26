<script setup>
import { ref, provide, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import BottomNav from './components/BottomNav.vue'
import { useTransactions } from './composables/useTransactions'
import { useTheme } from './composables/useTheme'
import { useAuth } from './composables/useAuth'

const route = useRoute()

const { theme, toggleTheme } = useTheme()
const transactions = useTransactions()
const auth = useAuth()

provide('theme', { theme, toggleTheme })
provide('transactions', transactions)
provide('auth', auth)

// Check if bottom nav should be hidden (for login/register pages)
const hideNav = computed(() => route.meta.hideNav)

onMounted(() => {
  document.documentElement.setAttribute('data-theme', theme.value)
})
</script>

<template>
  <div class="app">
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
    <BottomNav v-if="!hideNav" />
  </div>
</template>

<style>
.app {
  min-height: 100vh;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
