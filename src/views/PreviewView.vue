<template>
  <div class="preview-page" :style="canvasStyle">
    <div class="preview-widgets" :style="previewWidgetsStyle">
      <template v-for="widget in visibleWidgets" :key="widget.id">
        <div class="preview-widget" :style="getWidgetStyle(widget)">
          <!-- 文本 -->
          <div v-if="widget.type === 'text'" :style="getTextStyle(widget)" v-html="getDisplayContent(widget)"></div>

          <!-- 跑马灯 -->
          <MarqueeWidget v-else-if="widget.type === 'marquee'" :config="widget" :is-preview="true" />

          <!-- 图表 -->
          <ChartWidget v-else-if="widget.type === 'chart'" :config="widget" :is-preview="true" />

          <!-- 容器 -->
          <div v-else-if="widget.type === 'container'" :style="getContainerStyle(widget)" class="preview-container"></div>

          <!-- 图片 -->
          <ImageWidget v-else-if="widget.type === 'image'" :config="widget" />
        </div>
      </template>
    </div>

    <!-- 退出预览按钮 -->
    <div class="preview-exit">
      <el-button type="primary" size="small" @click="handleExit">
        <el-icon><CloseBold /></el-icon>
        退出预览
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import ImageWidget from '@/components/widgets/ImageWidget.vue'
import MarqueeWidget from '@/components/widgets/MarqueeWidget.vue'
import ChartWidget from '@/components/widgets/ChartWidget.vue'
import logger from '@/utils/logger'

const projectData = ref(null)
const previewScale = ref(1)

const visibleWidgets = computed(() => {
  if (!projectData.value?.widgets) return []
  return projectData.value.widgets.filter(w => w.visible !== false)
})

const canvasStyle = computed(() => {
  const config = projectData.value?.canvasConfig
  if (!config) return {}
  const style = {
    backgroundColor: config.backgroundColor || '#0d1b2a'
  }
  if (config.backgroundImage) {
    style.backgroundImage = `url(${config.backgroundImage})`
    style.backgroundSize = 'cover'
    style.backgroundPosition = 'center'
  }
  return style
})

const previewWidgetsStyle = computed(() => {
  const config = projectData.value?.canvasConfig
  if (!config) return {}
  return {
    width: config.width + 'px',
    height: config.height + 'px',
    position: 'relative',
    transform: `scale(${previewScale.value})`,
    transformOrigin: 'top center'
  }
})

function getWidgetStyle(widget) {
  const s = widget.style || {}
  return {
    position: 'absolute',
    left: s.left + 'px',
    top: s.top + 'px',
    width: s.width + 'px',
    height: s.height + 'px',
    backgroundColor: s.backgroundColor || 'transparent',
    border: s.borderWidth ? `${s.borderWidth}px ${s.borderStyle || 'solid'} ${s.borderColor || 'transparent'}` : 'none',
    borderRadius: s.borderRadius + 'px',
    opacity: s.opacity ?? 1,
    transform: s.rotate ? `rotate(${s.rotate}deg)` : 'none',
    boxShadow: s.shadowBlur ? `${s.shadowX || 0}px ${s.shadowY || 0}px ${s.shadowBlur}px ${s.shadowColor || 'rgba(0,0,0,0.3)'}` : 'none',
    overflow: 'hidden'
  }
}

function getTextStyle(widget) {
  const p = widget.props || {}
  return {
    fontSize: (p.fontSize || 18) + 'px',
    fontWeight: p.fontWeight || 'normal',
    fontFamily: p.fontFamily || 'Microsoft YaHei',
    color: p.color || '#fff',
    textAlign: p.textAlign || 'left',
    lineHeight: p.lineHeight || 1.5,
    letterSpacing: (p.letterSpacing || 0) + 'px',
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    padding: '8px',
    wordBreak: 'break-word'
  }
}

function getContainerStyle(widget) {
  const p = widget.props || {}
  const style = {
    width: '100%',
    height: '100%'
  }
  if (p.backgroundImage) {
    style.backgroundImage = `url(${p.backgroundImage})`
    style.backgroundSize = p.backgroundSize || 'cover'
    style.backgroundPosition = p.backgroundPosition || 'center'
  }
  return style
}

function getDisplayContent(widget) {
  return widget.props?.content || ''
}

function handleExit() {
  window.close()
}

onMounted(() => {
  const raw = localStorage.getItem('datavision_preview')
  if (raw) {
    try {
      projectData.value = JSON.parse(raw)
      logger.info('预览数据加载成功')
      // 自动缩放以适应视窗
      nextTick(() => {
        const config = projectData.value?.canvasConfig
        if (config) {
          const scaleX = window.innerWidth / config.width
          const scaleY = window.innerHeight / config.height
          previewScale.value = Math.min(scaleX, scaleY, 1)
        }
      })
    } catch (e) {
      logger.error('预览数据解析失败', { error: e.message })
    }
  }
})
</script>

<style scoped>
.preview-page {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  display: flex;
  justify-content: center;
  position: relative;
}

.preview-widgets {
  flex-shrink: 0;
}

.preview-exit {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 9999;
  opacity: 0.3;
  transition: opacity 0.3s;
}

.preview-exit:hover {
  opacity: 1;
}

.preview-container {
  border-radius: inherit;
}
</style>
