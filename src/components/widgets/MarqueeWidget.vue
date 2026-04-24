<template>
  <div
    class="marquee-widget"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <div class="marquee-track" ref="trackRef" :style="trackStyle">
      <span class="marquee-text" ref="textRef" :style="textStyle">{{ displayContent }}</span>
      <span class="marquee-text" :style="textStyle" aria-hidden="true">{{ displayContent }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'

const props = defineProps({
  config: { type: Object, required: true },
  isPreview: { type: Boolean, default: false }
})

const trackRef = ref(null)
const textRef = ref(null)
const offset = ref(0)
const textWidth = ref(0)
const paused = ref(false)

const displayContent = computed(() => props.config.props?.content || '跑马灯文字')
const speed = computed(() => props.config.props?.speed || 60) // px/s
const direction = computed(() => props.config.props?.direction || 'left')
const pauseOnHover = computed(() => props.config.props?.pauseOnHover !== false)

const textStyle = computed(() => {
  const p = props.config.props || {}
  return {
    fontSize: (p.fontSize || 20) + 'px',
    fontWeight: p.fontWeight || 'bold',
    fontFamily: p.fontFamily || 'Microsoft YaHei, sans-serif',
    color: p.color || '#00d4ff',
    whiteSpace: 'nowrap',
    display: 'inline-block',
    paddingRight: '60px'
  }
})

const trackStyle = computed(() => ({
  display: 'inline-flex',
  whiteSpace: 'nowrap',
  willChange: 'transform',
  transform: `translateX(${offset.value}px)`
}))

// ---- requestAnimationFrame 驱动动画 ----
let animId = null
let lastTime = 0

function animate(timestamp) {
  if (!lastTime) lastTime = timestamp
  const delta = (timestamp - lastTime) / 1000 // 秒
  lastTime = timestamp

  if (!paused.value && textWidth.value > 0) {
    const px = speed.value * delta
    if (direction.value === 'left') {
      offset.value -= px
      if (offset.value <= -textWidth.value) {
        offset.value += textWidth.value
      }
    } else {
      offset.value += px
      if (offset.value >= 0) {
        offset.value -= textWidth.value
      }
    }
  }

  animId = requestAnimationFrame(animate)
}

function measure() {
  nextTick(() => {
    if (textRef.value) {
      textWidth.value = textRef.value.getBoundingClientRect().width
      // 向右滚动初始位置在 -textWidth
      if (direction.value === 'right' && offset.value === 0) {
        offset.value = -textWidth.value
      }
    }
  })
}

function handleMouseEnter() {
  if (pauseOnHover.value) paused.value = true
}

function handleMouseLeave() {
  paused.value = false
}

watch([displayContent, () => props.config.props?.fontSize], () => {
  measure()
}, { flush: 'post' })

onMounted(() => {
  measure()
  // 多延迟一帧确保字体渲染完毕
  requestAnimationFrame(() => {
    measure()
    // 启动动画循环
    lastTime = 0
    animId = requestAnimationFrame(animate)
  })
})

onBeforeUnmount(() => {
  if (animId) {
    cancelAnimationFrame(animId)
    animId = null
  }
})
</script>

<style scoped>
.marquee-widget {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
  display: flex;
  align-items: center;
  user-select: none;
  cursor: inherit;
}

.marquee-track {
  flex-shrink: 0;
}

.marquee-text {
  flex-shrink: 0;
}
</style>
