<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Home, Receipt, PlusCircle, BarChart3, Settings } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const navItems = [
  { path: '/', icon: Home, label: 'Beranda' },
  { path: '/transactions', icon: Receipt, label: 'Transaksi' },
  { path: '/add', icon: PlusCircle, label: 'Tambah', isCenter: true },
  { path: '/reports', icon: BarChart3, label: 'Laporan' },
  { path: '/settings', icon: Settings, label: 'Pengaturan' }
]

const isActive = (path) => {
  return route.path === path
}

const navigate = (path) => {
  router.push(path)
}
</script>

<template>
  <nav class="bottom-nav">
    <button
      v-for="item in navItems"
      :key="item.path"
      :class="['nav-item', { active: isActive(item.path) }]"
      @click="navigate(item.path)"
    >
      <div v-if="item.isCenter" class="nav-add">
        <component :is="item.icon" :size="24" />
      </div>
      <template v-else>
        <component :is="item.icon" class="nav-icon" :size="22" />
        <span class="nav-label">{{ item.label }}</span>
      </template>
    </button>
  </nav>
</template>
