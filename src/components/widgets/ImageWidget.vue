<template>
  <div class="image-widget" :style="widgetStyle">
    <img v-if="config.props?.src" :src="config.props.src" :alt="config.props?.alt || '图片'" :style="imgStyle" @error="handleError" />
    <div v-else class="image-placeholder">
      <el-icon :size="30" color="rgba(255,255,255,0.15)"><Picture /></el-icon>
      <span>点击右侧上传图片</span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  config: { type: Object, required: true }
})

const hasError = ref(false)

const widgetStyle = computed(() => {
  const s = props.config.style || {}
  return {
    width: '100%',
    height: '100%',
    backgroundColor: s.backgroundColor || 'transparent',
    border: s.borderWidth ? `${s.borderWidth}px ${s.borderStyle || 'solid'} ${s.borderColor || 'transparent'}` : 'none',
    borderRadius: (s.borderRadius || 0) + 'px',
    boxShadow: s.shadowBlur ? `${s.shadowX || 0}px ${s.shadowY || 0}px ${s.shadowBlur}px ${s.shadowColor || 'rgba(0,0,0,0.3)'}` : 'none',
    overflow: 'hidden'
  }
})

const imgStyle = computed(() => ({
  width: '100%',
  height: '100%',
  objectFit: props.config.props?.fit || 'contain',
  display: 'block'
}))

function handleError() {
  hasError.value = true
}
</script>

<style scoped>
.image-widget {
  user-select: none;
  cursor: inherit;
}

.image-placeholder {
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
