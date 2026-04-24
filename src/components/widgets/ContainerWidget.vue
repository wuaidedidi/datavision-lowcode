<template>
  <div class="container-widget" :style="containerStyle">
    <div v-if="!config.props?.backgroundImage" class="container-placeholder">
      <el-icon :size="30" color="rgba(255,255,255,0.15)"><Grid /></el-icon>
      <span>容器</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  config: { type: Object, required: true }
})

const containerStyle = computed(() => {
  const s = props.config.style || {}
  const p = props.config.props || {}
  const style = {
    width: '100%',
    height: '100%',
    backgroundColor: s.backgroundColor || 'transparent',
    border: s.borderWidth ? `${s.borderWidth}px ${s.borderStyle || 'solid'} ${s.borderColor || 'transparent'}` : 'none',
    borderRadius: (s.borderRadius || 0) + 'px',
    boxShadow: s.shadowBlur ? `${s.shadowX || 0}px ${s.shadowY || 0}px ${s.shadowBlur}px ${s.shadowColor || 'rgba(0,0,0,0.3)'}` : 'none',
    overflow: p.overflow || 'hidden'
  }
  if (p.backgroundImage) {
    style.backgroundImage = `url(${p.backgroundImage})`
    style.backgroundSize = p.backgroundSize || 'cover'
    style.backgroundPosition = p.backgroundPosition || 'center'
    style.backgroundRepeat = 'no-repeat'
  }
  return style
})
</script>

<style scoped>
.container-widget {
  user-select: none;
  cursor: inherit;
}

.container-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.1);
  font-size: 12px;
  border: 1px dashed rgba(255, 255, 255, 0.1);
  border-radius: inherit;
}
</style>
