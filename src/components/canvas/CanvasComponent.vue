<template>
  <div
    class="canvas-component"
    :class="{ 'is-selected': isSelected, 'is-locked': widget.locked }"
    :style="componentStyle"
    @mousedown.stop="handleMouseDown"
    @click.stop="editorStore.selectWidget(widget.id)"
    @contextmenu.prevent="handleContextMenu"
  >
    <!-- 实际组件内容 -->
    <div class="component-content">
      <!-- 文本 -->
      <TextWidget v-if="widget.type === 'text'" :config="widget" />

      <!-- 跑马灯 -->
      <MarqueeWidget v-else-if="widget.type === 'marquee'" :config="widget" />

      <!-- 图表 -->
      <ChartWidget v-else-if="widget.type === 'chart'" :config="widget" />

      <!-- 容器 -->
      <ContainerWidget v-else-if="widget.type === 'container'" :config="widget" />

      <!-- 图片 -->
      <ImageWidget v-else-if="widget.type === 'image'" :config="widget" />
    </div>

    <!-- 选中框 + 缩放手柄 -->
    <template v-if="isSelected && !widget.locked">
      <div class="resize-handle nw" @mousedown.stop="startResize('nw', $event)"></div>
      <div class="resize-handle n" @mousedown.stop="startResize('n', $event)"></div>
      <div class="resize-handle ne" @mousedown.stop="startResize('ne', $event)"></div>
      <div class="resize-handle e" @mousedown.stop="startResize('e', $event)"></div>
      <div class="resize-handle se" @mousedown.stop="startResize('se', $event)"></div>
      <div class="resize-handle s" @mousedown.stop="startResize('s', $event)"></div>
      <div class="resize-handle sw" @mousedown.stop="startResize('sw', $event)"></div>
      <div class="resize-handle w" @mousedown.stop="startResize('w', $event)"></div>
    </template>

    <!-- 右键菜单 -->
    <teleport to="body">
      <div v-if="showMenu" class="ctx-menu" :style="{ left: menuPos.x + 'px', top: menuPos.y + 'px' }" @click.stop>
        <div class="ctx-item" @click="handleCopy"><el-icon><CopyDocument /></el-icon> 复制</div>
        <div class="ctx-item" @click="handleDelete"><el-icon><Delete /></el-icon> 删除</div>
        <div class="ctx-divider"></div>
        <div class="ctx-item" @click="editorStore.moveWidgetToTop(widget.id); closeMenu()"><el-icon><Top /></el-icon> 置顶</div>
        <div class="ctx-item" @click="editorStore.moveWidgetToBottom(widget.id); closeMenu()"><el-icon><Bottom /></el-icon> 置底</div>
        <div class="ctx-item" @click="editorStore.moveWidgetUp(widget.id); closeMenu()"><el-icon><ArrowUp /></el-icon> 上移一层</div>
        <div class="ctx-item" @click="editorStore.moveWidgetDown(widget.id); closeMenu()"><el-icon><ArrowDown /></el-icon> 下移一层</div>
        <div class="ctx-divider"></div>
        <div class="ctx-item" @click="editorStore.toggleLock(widget.id); closeMenu()">
          <el-icon><Lock v-if="!widget.locked" /><Unlock v-else /></el-icon>
          {{ widget.locked ? '解锁' : '锁定' }}
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useEditorStore } from '@/stores/editor'
import TextWidget from '@/components/widgets/TextWidget.vue'
import MarqueeWidget from '@/components/widgets/MarqueeWidget.vue'
import ChartWidget from '@/components/widgets/ChartWidget.vue'
import ContainerWidget from '@/components/widgets/ContainerWidget.vue'
import ImageWidget from '@/components/widgets/ImageWidget.vue'

const props = defineProps({
  widget: { type: Object, required: true },
  scale: { type: Number, default: 1 },
  isSelected: { type: Boolean, default: false }
})

const editorStore = useEditorStore()

const showMenu = ref(false)
const menuPos = ref({ x: 0, y: 0 })

const componentStyle = computed(() => {
  const s = props.widget.style || {}
  return {
    position: 'absolute',
    left: s.left + 'px',
    top: s.top + 'px',
    width: s.width + 'px',
    height: s.height + 'px',
    zIndex: props.isSelected ? 999 : 'auto',
    opacity: s.opacity ?? 1,
    transform: s.rotate ? `rotate(${s.rotate}deg)` : 'none',
    cursor: props.widget.locked ? 'default' : 'move',
    backgroundColor: s.backgroundColor || 'transparent',
    border: s.borderWidth ? `${s.borderWidth}px ${s.borderStyle || 'solid'} ${s.borderColor || 'transparent'}` : 'none',
    borderRadius: (s.borderRadius || 0) + 'px',
    boxShadow: s.shadowBlur ? `${s.shadowX || 0}px ${s.shadowY || 0}px ${s.shadowBlur}px ${s.shadowColor || 'rgba(0,0,0,0.3)'}` : 'none',
    overflow: 'hidden'
  }
})

// 拖拽移动
let isDragging = false
let startX = 0, startY = 0
let origLeft = 0, origTop = 0

function handleMouseDown(e) {
  if (props.widget.locked) return
  if (e.button !== 0) return

  editorStore.selectWidget(props.widget.id)
  isDragging = true
  startX = e.clientX
  startY = e.clientY
  origLeft = props.widget.style.left
  origTop = props.widget.style.top

  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

function handleMouseMove(e) {
  if (!isDragging) return
  const dx = (e.clientX - startX) / props.scale
  const dy = (e.clientY - startY) / props.scale
  editorStore.updateWidget(props.widget.id, {
    style: {
      left: Math.round(origLeft + dx),
      top: Math.round(origTop + dy)
    }
  })
}

function handleMouseUp() {
  if (isDragging) {
    isDragging = false
    editorStore.updateWidgetWithSnapshot(props.widget.id, {})
  }
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
}

// 缩放
let resizeDir = ''
let resizeStartX = 0, resizeStartY = 0
let origW = 0, origH = 0, origL = 0, origT = 0

function startResize(dir, e) {
  e.preventDefault()
  resizeDir = dir
  resizeStartX = e.clientX
  resizeStartY = e.clientY
  origW = props.widget.style.width
  origH = props.widget.style.height
  origL = props.widget.style.left
  origT = props.widget.style.top

  document.addEventListener('mousemove', handleResizeMove)
  document.addEventListener('mouseup', handleResizeUp)
}

function handleResizeMove(e) {
  const dx = (e.clientX - resizeStartX) / props.scale
  const dy = (e.clientY - resizeStartY) / props.scale
  const updates = {}

  if (resizeDir.includes('e')) updates.width = Math.max(40, origW + dx)
  if (resizeDir.includes('w')) {
    updates.width = Math.max(40, origW - dx)
    updates.left = origL + (origW - updates.width)
  }
  if (resizeDir.includes('s')) updates.height = Math.max(30, origH + dy)
  if (resizeDir.includes('n')) {
    updates.height = Math.max(30, origH - dy)
    updates.top = origT + (origH - updates.height)
  }

  editorStore.updateWidget(props.widget.id, { style: updates })
}

function handleResizeUp() {
  editorStore.updateWidgetWithSnapshot(props.widget.id, {})
  document.removeEventListener('mousemove', handleResizeMove)
  document.removeEventListener('mouseup', handleResizeUp)
}

// 右键菜单
function handleContextMenu(e) {
  editorStore.selectWidget(props.widget.id)
  showMenu.value = true
  menuPos.value = { x: e.clientX, y: e.clientY }
}

function closeMenu() {
  showMenu.value = false
}

function handleCopy() {
  editorStore.duplicateWidget(props.widget.id)
  closeMenu()
}

function handleDelete() {
  editorStore.removeWidget(props.widget.id)
  closeMenu()
}

function handleGlobalClick() {
  if (showMenu.value) showMenu.value = false
}

onMounted(() => {
  document.addEventListener('click', handleGlobalClick)
})

onUnmounted(() => {
  document.removeEventListener('click', handleGlobalClick)
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
  document.removeEventListener('mousemove', handleResizeMove)
  document.removeEventListener('mouseup', handleResizeUp)
})
</script>

<style scoped>
.canvas-component {
  position: absolute;
  user-select: none;
}

.canvas-component.is-selected {
  outline: 2px solid #409eff;
  outline-offset: -1px;
}

.canvas-component.is-locked {
  cursor: default !important;
}

.component-content {
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: auto;
}

/* 缩放手柄 */
.resize-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background: #409eff;
  border: 1px solid #fff;
  border-radius: 2px;
  z-index: 10;
}

.resize-handle.nw { top: -5px; left: -5px; cursor: nw-resize; }
.resize-handle.n { top: -5px; left: 50%; transform: translateX(-50%); cursor: n-resize; }
.resize-handle.ne { top: -5px; right: -5px; cursor: ne-resize; }
.resize-handle.e { top: 50%; right: -5px; transform: translateY(-50%); cursor: e-resize; }
.resize-handle.se { bottom: -5px; right: -5px; cursor: se-resize; }
.resize-handle.s { bottom: -5px; left: 50%; transform: translateX(-50%); cursor: s-resize; }
.resize-handle.sw { bottom: -5px; left: -5px; cursor: sw-resize; }
.resize-handle.w { top: 50%; left: -5px; transform: translateY(-50%); cursor: w-resize; }

/* 右键菜单 */
.ctx-menu {
  position: fixed;
  z-index: 10000;
  background: var(--dv-bg-card);
  border: 1px solid var(--dv-border);
  border-radius: 8px;
  padding: 4px;
  min-width: 160px;
  box-shadow: var(--dv-shadow-lg);
}

.ctx-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  font-size: 13px;
  color: var(--dv-text-primary);
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.15s;
}

.ctx-item:hover {
  background: var(--dv-bg-hover);
  color: var(--dv-primary);
}

.ctx-divider {
  height: 1px;
  background: var(--dv-border);
  margin: 4px 8px;
}
</style>
