<template>
  <div class="text-widget" :style="textStyle">
    {{ displayContent }}
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  config: { type: Object, required: true }
})

const displayContent = computed(() => {
  return props.config.props?.content || '文本'
})

const textStyle = computed(() => {
  const p = props.config.props || {}
  const s = props.config.style || {}
  return {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    padding: '8px',
    fontSize: (p.fontSize || 18) + 'px',
    fontWeight: p.fontWeight || 'normal',
    fontFamily: p.fontFamily || 'Microsoft YaHei',
    color: p.color || '#ffffff',
    textAlign: p.textAlign || 'left',
    lineHeight: p.lineHeight || 1.5,
    letterSpacing: (p.letterSpacing || 0) + 'px',
    backgroundColor: s.backgroundColor || 'transparent',
    border: s.borderWidth ? `${s.borderWidth}px ${s.borderStyle || 'solid'} ${s.borderColor || 'transparent'}` : 'none',
    borderRadius: (s.borderRadius || 0) + 'px',
    boxShadow: s.shadowBlur ? `${s.shadowX || 0}px ${s.shadowY || 0}px ${s.shadowBlur}px ${s.shadowColor || 'rgba(0,0,0,0.3)'}` : 'none',
    wordBreak: 'break-word',
    overflow: 'hidden'
  }
})
</script>

<style scoped>
.text-widget {
  user-select: none;
  cursor: inherit;
}
</style>
