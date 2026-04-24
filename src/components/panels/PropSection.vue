<template>
  <div class="prop-section">
    <div class="section-title" @click="collapsed = !collapsed">
      <div class="title-left">
        <span class="title-accent"></span>
        <span>{{ title }}</span>
      </div>
      <el-icon class="toggle-icon" :class="{ collapsed }"><ArrowDown /></el-icon>
    </div>
    <Transition name="section-fold">
      <div v-show="!collapsed" class="section-content">
        <slot />
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  title: { type: String, required: true }
})

const collapsed = ref(false)
</script>

<style scoped>
.prop-section {
  margin-bottom: 2px;
}

.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 16px;
  font-size: 12px;
  font-weight: 600;
  color: var(--dv-text-secondary);
  cursor: pointer;
  transition: all 0.2s;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.section-title:hover {
  color: var(--dv-text-primary);
  background: var(--dv-bg-hover);
}

.title-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 左侧青色装饰竖线 */
.title-accent {
  width: 2px;
  height: 12px;
  background: var(--dv-gradient-primary);
  border-radius: 1px;
  box-shadow: 0 0 6px var(--dv-primary-glow);
}

.toggle-icon {
  transition: transform 0.25s ease;
  font-size: 12px;
  color: var(--dv-text-muted);
}

.toggle-icon.collapsed {
  transform: rotate(-90deg);
}

.section-content {
  padding: 4px 0 8px;
}

/* 折叠动画 */
.section-fold-enter-active,
.section-fold-leave-active {
  transition: all 0.2s ease;
  overflow: hidden;
}

.section-fold-enter-from,
.section-fold-leave-to {
  opacity: 0;
  max-height: 0;
}

.section-fold-enter-to,
.section-fold-leave-from {
  opacity: 1;
}
</style>
