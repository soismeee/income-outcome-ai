<script setup>
import { ref, watch, computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: [Number, String],
    default: 0
  },
  placeholder: {
    type: String,
    default: 'Rp 0'
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const formattedValue = ref('')

// Parse string back to number
const parse = (str) => {
  if (!str) return 0
  // Remove all non-numeric characters
  return parseInt(str.replace(/[^0-9]/g, '')) || 0
}

// Format number to Rupiah string
const format = (value) => {
  if (!value && value !== 0) return ''
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value)
}

// Initialize
watch(() => props.modelValue, (newVal) => {
  // Only update if the parsed current formatted value doesn't match the new value
  // This prevents cursor jumping/loops when typing
  const cleanCurrent = parse(formattedValue.value)
  if (cleanCurrent !== newVal) {
    formattedValue.value = format(newVal)
  }
}, { immediate: true })

const handleInput = (event) => {
  let value = event.target.value
  
  // Format the input value immediately to prevent invalid characters
  // parsing it first ensures we deal with a number
  const number = parse(value)
  
  // Update parent with number
  emit('update:modelValue', number)
  
  // Update display with formatted string
  // Note: updating this while typing allows for better masking
  formattedValue.value = format(number)
}

</script>

<template>
  <input
    type="text"
    :value="formattedValue"
    @input="handleInput"
    :placeholder="placeholder"
    :disabled="disabled"
    class="form-input"
  />
</template>

<style scoped>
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

.form-input:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
