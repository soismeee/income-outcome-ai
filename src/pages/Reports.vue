<script setup>
import { ref, inject, computed, onMounted, watch } from 'vue'
import { Download } from 'lucide-vue-next'
import { formatCurrency, getCurrentMonthName, calculatePercentage } from '../utils/formatters'
import { Bar, Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js'
import { useReports } from '../composables/useReports'
import { useCategories } from '../composables/useCategories'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

const { theme } = inject('theme')
const { summary, categoryBreakdown, fetchReportData, isLoading } = useReports()
const { categories, fetchCategories } = useCategories()

// State
const selectedPeriod = ref('monthly')

const periods = [
  { value: 'daily', label: 'Harian' },
  { value: 'weekly', label: 'Mingguan' },
  { value: 'monthly', label: 'Bulanan' },
  { value: 'yearly', label: 'Tahunan' }
]

onMounted(() => {
  fetchCategories()
  fetchReportData(selectedPeriod.value)
})

watch(selectedPeriod, (newPeriod) => {
  fetchReportData(newPeriod)
})

// Computed
const isDark = computed(() => theme.value === 'dark')
const textColor = computed(() => isDark.value ? '#f8fafc' : '#1e293b')
const gridColor = computed(() => isDark.value ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)')

// Category breakdown data
const categoryChartData = computed(() => {
  const labels = []
  const data = []
  const colors = []
  
  categoryBreakdown.value.forEach(item => {
    // API returns name, amount, color, icon (from reportController.js getByCategory)
    if (parseFloat(item.amount) > 0) {
      labels.push(item.name || 'Uncategorized')
      data.push(parseFloat(item.amount))
      colors.push(item.color || '#94a3b8')
    }
  })
  
  return { labels, data, colors }
})

// Doughnut chart data
const doughnutData = computed(() => ({
  labels: categoryChartData.value.labels,
  datasets: [{
    data: categoryChartData.value.data,
    backgroundColor: categoryChartData.value.colors,
    borderWidth: 0,
    hoverOffset: 10
  }]
}))

const doughnutOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '70%',
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      callbacks: {
        label: (context) => {
          const value = context.raw
          return ` ${formatCurrency(value)}`
        }
      }
    }
  }
}))

// Bar chart data (income vs expense)
const barData = computed(() => ({
  labels: ['Pemasukan', 'Pengeluaran'],
  datasets: [{
    data: [summary.value.income, summary.value.expense],
    backgroundColor: ['#10b981', '#ef4444'],
    borderRadius: 8,
    barThickness: 60
  }]
}))

const barOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      callbacks: {
        label: (context) => formatCurrency(context.raw)
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        color: gridColor.value
      },
      ticks: {
        color: textColor.value,
        callback: (value) => formatCurrency(value)
      }
    },
    x: {
      grid: {
        display: false
      },
      ticks: {
        color: textColor.value
      }
    }
  }
}))

// Category list with percentages
const categoryBreakdownList = computed(() => {
  const total = categoryChartData.value.data.reduce((a, b) => a + b, 0)
  return categoryBreakdown.value.map(item => {
    const amount = parseFloat(item.amount)
    return {
      name: item.name || 'Uncategorized',
      amount,
      percentage: total > 0 ? calculatePercentage(amount, total) : 0,
      color: item.color || '#94a3b8',
      icon: item.icon || '📦'
    }
  }).sort((a, b) => b.amount - a.amount)
})

import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const downloadReport = () => {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.width
  
  // Title
  doc.setFontSize(20)
  doc.text('Laporan Keuangan', pageWidth / 2, 20, { align: 'center' })
  
  // Period info
  doc.setFontSize(12)
  doc.setTextColor(100)
  const periodLabel = periods.find(p => p.value === selectedPeriod.value)?.label
  doc.text(`Periode: ${periodLabel || 'Bulanan'}`, pageWidth / 2, 30, { align: 'center' })
  
  // Summary Section
  const startY = 40
  doc.setDrawColor(200)
  doc.setFillColor(250)
  doc.rect(14, startY, pageWidth - 28, 30, 'FD')
  
  // Income
  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text('Pemasukan', 20, startY + 10)
  doc.setFontSize(14)
  doc.setTextColor(16, 185, 129) // green-500
  doc.text(formatCurrency(summary.value.income), 20, startY + 20)
  
  // Expense
  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text('Pengeluaran', pageWidth / 2 + 10, startY + 10)
  doc.setFontSize(14)
  doc.setTextColor(239, 68, 68) // red-500
  doc.text(formatCurrency(summary.value.expense), pageWidth / 2 + 10, startY + 20)
  
  // Table Breakdown
  doc.setTextColor(0)
  doc.setFontSize(14)
  doc.text('Rincian Pengeluaran', 14, startY + 45)
  
  const tableData = categoryBreakdownList.value.map(item => [
    item.name,
    `${item.percentage}%`,
    formatCurrency(item.amount)
  ])
  
  autoTable(doc, {
    startY: startY + 50,
    head: [['Kategori', 'Persentase', 'Jumlah']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [41, 128, 185] },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 30, halign: 'center' },
      2: { cellWidth: 50, halign: 'right' }
    }
  })
  
  // Footer with date
  const pageHeight = doc.internal.pageSize.height
  doc.setFontSize(8)
  doc.setTextColor(150)
  doc.text(`Generated on ${new Date().toLocaleString('id-ID')}`, 14, pageHeight - 10)
  
  doc.save(`laporan-${selectedPeriod.value}-${new Date().toISOString().split('T')[0]}.pdf`)
}
</script>

<template>
  <div class="page reports-page">
    <!-- Header -->
    <header class="page-header">
      <h1 class="page-title">Laporan</h1>
      <button class="btn btn-ghost" @click="downloadReport">
        <Download :size="20" />
      </button>
    </header>

    <div class="page-content">
      <!-- Period Tabs -->
      <div class="period-tabs">
        <button
          v-for="period in periods"
          :key="period.value"
          :class="['period-tab', { active: selectedPeriod === period.value }]"
          @click="selectedPeriod = period.value"
        >
          {{ period.label }}
        </button>
      </div>

      <!-- Summary Cards -->
      <div class="summary-row">
        <div class="card summary-card income">
          <span class="summary-label">Pemasukan</span>
          <span class="summary-value text-income">{{ formatCurrency(summary.income) }}</span>
        </div>
        <div class="card summary-card expense">
          <span class="summary-label">Pengeluaran</span>
          <span class="summary-value text-expense">{{ formatCurrency(summary.expense) }}</span>
        </div>
      </div>

      <!-- Bar Chart -->
      <section class="section">
        <h3 class="section-title">Perbandingan</h3>
        <div class="card chart-card">
          <div class="chart-container bar-chart">
            <Bar :data="barData" :options="barOptions" />
          </div>
        </div>
      </section>

      <!-- Doughnut Chart -->
      <section class="section">
        <h3 class="section-title">Pengeluaran per Kategori</h3>
        <div class="card chart-card">
          <div class="doughnut-container">
            <div class="chart-container doughnut-chart">
              <Doughnut :data="doughnutData" :options="doughnutOptions" />
              <div class="doughnut-center">
                <span class="doughnut-total-label">Total</span>
                <span class="doughnut-total-value">{{ formatCurrency(summary.expense) }}</span>
              </div>
            </div>
            
            <!-- Category Legend -->
            <div class="category-legend">
              <div 
                v-for="cat in categoryBreakdownList" 
                :key="cat.name"
                class="legend-item"
              >
                <div class="legend-left">
                  <span class="legend-dot" :style="{ backgroundColor: cat.color }"></span>
                  <span class="legend-icon">{{ cat.icon }}</span>
                  <span class="legend-name">{{ cat.name }}</span>
                </div>
                <div class="legend-right">
                  <span class="legend-percentage">{{ cat.percentage }}%</span>
                  <span class="legend-amount">{{ formatCurrency(cat.amount) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.reports-page {
  background: var(--bg-primary);
}

/* Period Tabs */
.period-tabs {
  display: flex;
  gap: var(--space-2);
  margin-bottom: var(--space-5);
  overflow-x: auto;
  scrollbar-width: none;
}

.period-tabs::-webkit-scrollbar {
  display: none;
}

.period-tab {
  padding: var(--space-2) var(--space-4);
  background: var(--bg-tertiary);
  border: none;
  border-radius: var(--radius-full);
  color: var(--text-secondary);
  font-weight: 500;
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
}

.period-tab.active {
  background: var(--primary-600);
  color: white;
}

/* Summary Row */
.summary-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
}

.summary-card {
  padding: var(--space-4);
}

.summary-label {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  display: block;
  margin-bottom: var(--space-1);
}

.summary-value {
  font-size: var(--font-size-lg);
  font-weight: 700;
}

/* Chart Container */
.chart-card {
  padding: var(--space-4);
}

.chart-container {
  position: relative;
}

.bar-chart {
  height: 200px;
}

.doughnut-chart {
  height: 200px;
  margin: 0 auto;
  max-width: 200px;
}

/* Doughnut Center */
.doughnut-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.doughnut-total-label {
  display: block;
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.doughnut-total-value {
  font-size: var(--font-size-base);
  font-weight: 700;
  color: var(--text-primary);
}

/* Category Legend */
.category-legend {
  margin-top: var(--space-5);
}

.legend-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--border-light);
}

.legend-item:last-child {
  border-bottom: none;
}

.legend-left {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: var(--radius-full);
}

.legend-icon {
  font-size: var(--font-size-lg);
}

.legend-name {
  font-size: var(--font-size-sm);
  color: var(--text-primary);
}

.legend-right {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.legend-percentage {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--text-secondary);
}

.legend-amount {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-primary);
}
</style>
