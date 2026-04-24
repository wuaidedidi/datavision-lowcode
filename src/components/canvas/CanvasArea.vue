<template>
  <div class="canvas-area" ref="canvasWrapRef" @wheel.ctrl.prevent="handleWheel" @click.self="editorStore.clearSelection()">
    <div class="canvas-inner" :style="canvasTransformStyle">
      <div class="canvas-board" :style="canvasBoardStyle" ref="canvasRef" @drop.prevent="handleDrop" @dragover.prevent="handleDragOver" @click.self="editorStore.clearSelection()">
        <!-- 网格背景 -->
        <svg v-if="editorStore.canvasConfig.showGrid" class="canvas-grid" :width="editorStore.canvasConfig.width" :height="editorStore.canvasConfig.height">
          <defs>
            <pattern :id="'grid'" :width="editorStore.canvasConfig.gridSize" :height="editorStore.canvasConfig.gridSize" patternUnits="userSpaceOnUse">
              <path :d="`M ${editorStore.canvasConfig.gridSize} 0 L 0 0 0 ${editorStore.canvasConfig.gridSize}`" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        <!-- 组件 -->
        <CanvasComponent
          v-for="widget in visibleWidgets"
          :key="widget.id"
          :widget="widget"
          :scale="editorStore.scale"
          :is-selected="editorStore.selectedWidgetId === widget.id"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useEditorStore } from '@/stores/editor'
import { WIDGET_TYPES } from '@/utils/constants'
import CanvasComponent from './CanvasComponent.vue'

const editorStore = useEditorStore()
const canvasWrapRef = ref(null)
const canvasRef = ref(null)

const visibleWidgets = computed(() => {
  return editorStore.widgets.filter(w => w.visible !== false)
})

const canvasTransformStyle = computed(() => ({
  transform: `scale(${editorStore.scale})`,
  transformOrigin: 'center top',
  display: 'inline-block',
  margin: '40px auto',
  minWidth: editorStore.canvasConfig.width + 'px'
}))

const canvasBoardStyle = computed(() => {
  const config = editorStore.canvasConfig
  const style = {
    width: config.width + 'px',
    height: config.height + 'px',
    backgroundColor: config.backgroundColor || '#0d1b2a',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 4px 30px rgba(0,0,0,0.5)'
  }
  if (config.backgroundImage) {
    style.backgroundImage = `url(${config.backgroundImage})`
    style.backgroundSize = 'cover'
    style.backgroundPosition = 'center'
  }
  return style
})

function handleWheel(e) {
  const delta = e.deltaY > 0 ? -0.05 : 0.05
  editorStore.setScale(editorStore.scale + delta)
}

function handleDrop(e) {
  const data = e.dataTransfer.getData('widget-data')
  if (!data) return
  try {
    const parsed = JSON.parse(data)
    const rect = canvasRef.value?.getBoundingClientRect()
    if (!rect) return

    const x = (e.clientX - rect.left) / editorStore.scale
    const y = (e.clientY - rect.top) / editorStore.scale

    const widget = editorStore.addWidget(parsed.type, parsed)
    editorStore.updateWidget(widget.id, {
      style: { left: Math.max(0, x - 50), top: Math.max(0, y - 25) }
    })
  } catch (err) {
    // 静默处理
  }
}

function handleDragOver(e) {
  e.dataTransfer.dropEffect = 'copy'
}
</script>

<style scoped>
.canvas-area {
  width: 100%;
  height: 100%;
  overflow: auto;
  display: flex;
  justify-content: center;
  background:
    radial-gradient(circle at 20% 30%, rgba(64, 158, 255, 0.03) 0%, transparent 50%),
    radial-gradient(circle at 80% 70%, rgba(103, 194, 58, 0.02) 0%, transparent 50%),
    var(--dv-bg-deep);
}

.canvas-inner {
  flex-shrink: 0;
}

.canvas-board {
  position: relative;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.canvas-grid {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  z-index: 0;
}
</style>
