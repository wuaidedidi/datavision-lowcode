<template>
  <div class="prop-row">
    <label class="prop-label">{{ label }}</label>
    <div class="prop-value">
      <slot />
    </div>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true }
})
</script>

<style scoped>
.prop-row {
  display: flex;
  align-items: center;
  padding: 5px 16px;
  gap: 10px;
  min-height: 36px;
}

.prop-label {
  width: 56px;
  flex-shrink: 0;
  font-size: 12px;
  color: var(--dv-text-muted);
  text-align: right;
  letter-spacing: 0.3px;
}

.prop-value {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  overflow: hidden;
}

.prop-value :deep(.el-input-number) {
  width: 100%;
}

.prop-value :deep(.el-select) {
  width: 100% !important;
  max-width: 100%;
}

.prop-value :deep(.el-slider) {
  width: 100%;
}

.prop-value :deep(.el-input) {
  width: 100%;
}
</style>
