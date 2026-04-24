<template>
  <div class="component-panel">
    <div class="panel-title">
      <el-icon><Grid /></el-icon>
      <span>组件库</span>
    </div>

    <el-collapse v-model="activeCategories" class="component-collapse">
      <el-collapse-item
        v-for="category in COMPONENT_CATEGORIES"
        :key="category.name"
        :name="category.name"
      >
        <template #title>
          <div class="category-title">
            <el-icon><component :is="category.icon" /></el-icon>
            <span>{{ category.name }}</span>
          </div>
        </template>
        <div class="component-grid">
          <div
            v-for="item in category.items"
            :key="item.label"
            class="component-item"
            draggable="true"
            @dragstart="handleDragStart($event, item)"
            @click="handleClick(item)"
          >
            <div class="item-icon">
              <el-icon :size="22"><component :is="item.icon" /></el-icon>
            </div>
            <span class="item-label">{{ item.label }}</span>
          </div>
        </div>
      </el-collapse-item>
    </el-collapse>

    <!-- 图层列表 -->
    <div class="panel-section">
      <div class="panel-title">
        <el-icon><Menu /></el-icon>
        <span>图层列表</span>
        <span class="layer-count">{{ editorStore.widgets.length }}</span>
      </div>
      <div class="layer-list">
        <div
          v-for="widget in reversedWidgets"
          :key="widget.id"
          class="layer-item"
          :class="{ 'is-active': editorStore.selectedWidgetId === widget.id }"
          @click="editorStore.selectWidget(widget.id)"
        >
          <el-icon class="layer-icon" :size="14">
            <component :is="getWidgetIcon(widget)" />
          </el-icon>
          <span class="layer-name">{{ widget.label || widget.type }}</span>
          <div class="layer-actions">
            <el-icon
              class="layer-btn"
              :size="12"
              @click.stop="editorStore.toggleVisible(widget.id)"
            >
              <View v-if="widget.visible !== false" />
              <Hide v-else />
            </el-icon>
            <el-icon
              class="layer-btn"
              :size="12"
              @click.stop="editorStore.toggleLock(widget.id)"
            >
              <Lock v-if="widget.locked" />
              <Unlock v-else />
            </el-icon>
          </div>
        </div>
        <div v-if="editorStore.widgets.length === 0" class="empty-layers">
          <el-icon :size="32" color="#6e7681"><Files /></el-icon>
          <p>从上方拖拽组件到画布</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useEditorStore } from '@/stores/editor'
import { COMPONENT_CATEGORIES, WIDGET_TYPES } from '@/utils/constants'

const editorStore = useEditorStore()
const activeCategories = ref(COMPONENT_CATEGORIES.map(c => c.name))

const reversedWidgets = computed(() => [...editorStore.widgets].reverse())

function handleDragStart(e, item) {
  e.dataTransfer.setData('widget-data', JSON.stringify(item))
  e.dataTransfer.effectAllowed = 'copy'
}

function handleClick(item) {
  editorStore.addWidget(item.type, item)
}

function getWidgetIcon(widget) {
  if (widget.type === WIDGET_TYPES.TEXT) return 'Document'
  if (widget.type === WIDGET_TYPES.MARQUEE) return 'Right'
  if (widget.type === WIDGET_TYPES.CHART) return 'TrendCharts'
  if (widget.type === WIDGET_TYPES.CONTAINER) return 'Grid'
  if (widget.type === WIDGET_TYPES.IMAGE) return 'Picture'
  return 'Files'
}
</script>

<style scoped>
.component-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 16px;
  font-size: 13px;
  font-weight: 600;
  color: var(--dv-text-primary);
  border-bottom: 1px solid var(--dv-border);
  position: relative;
}

/* 标题左侧发光竖条 */
.panel-title .el-icon {
  color: var(--dv-primary);
  filter: drop-shadow(0 0 4px var(--dv-primary-glow));
}

.layer-count {
  margin-left: auto;
  background: var(--dv-bg-hover);
  padding: 2px 10px;
  border-radius: 10px;
  font-size: 11px;
  color: var(--dv-primary);
  font-weight: 600;
  border: 1px solid var(--dv-border);
}

.component-collapse {
  border: none;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.component-collapse :deep(.el-collapse-item__header) {
  padding: 0 16px;
  height: 42px;
  font-size: 13px;
  border-color: var(--dv-border) !important;
}

.component-collapse :deep(.el-collapse-item__content) {
  padding: 4px 10px 14px;
}

.category-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
}

.category-title .el-icon {
  color: var(--dv-primary);
}

.component-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.component-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 12px 4px 10px;
  background: var(--dv-bg-dark);
  border: 1px solid var(--dv-border);
  border-radius: 8px;
  cursor: grab;
  transition: all 0.25s ease;
  user-select: none;
  position: relative;
  overflow: hidden;
}

/* 卡片顶部装饰线 */
.component-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 20%;
  right: 20%;
  height: 1px;
  background: var(--dv-gradient-primary);
  opacity: 0;
  transition: opacity 0.25s;
}

.component-item:hover {
  background: var(--dv-bg-hover);
  border-color: var(--dv-primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 212, 255, 0.12), var(--dv-glow-sm);
}

.component-item:hover::before {
  opacity: 1;
  left: 0;
  right: 0;
}

.component-item:active {
  cursor: grabbing;
  transform: translateY(0);
}

.item-icon {
  color: var(--dv-primary);
  transition: filter 0.25s;
}

.component-item:hover .item-icon {
  filter: drop-shadow(0 0 6px var(--dv-primary-glow));
}

.item-label {
  font-size: 11px;
  color: var(--dv-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  transition: color 0.2s;
}

.component-item:hover .item-label {
  color: var(--dv-text-primary);
}

/* ======== 图层列表 ======== */
.panel-section {
  flex-shrink: 0;
  max-height: 240px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-top: 1px solid var(--dv-border);
}

.layer-list {
  flex: 1;
  overflow-y: auto;
  padding: 4px 8px;
}

.layer-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
  font-size: 12px;
  color: var(--dv-text-secondary);
  position: relative;
  border: 1px solid transparent;
}

.layer-item:hover {
  background: var(--dv-bg-hover);
  border-color: var(--dv-border);
}

.layer-item.is-active {
  background: var(--dv-bg-active);
  border-color: var(--dv-border-active);
  color: var(--dv-primary);
}

/* 选中指示条 */
.layer-item.is-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 25%;
  bottom: 25%;
  width: 2px;
  background: var(--dv-gradient-primary);
  border-radius: 0 2px 2px 0;
  box-shadow: 0 0 6px var(--dv-primary-glow);
}

.layer-icon {
  flex-shrink: 0;
}

.layer-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.layer-actions {
  display: flex;
  gap: 6px;
  opacity: 0;
  transition: opacity 0.15s;
}

.layer-item:hover .layer-actions {
  opacity: 1;
}

.layer-btn {
  cursor: pointer;
  color: var(--dv-text-muted);
  transition: all 0.15s;
}

.layer-btn:hover {
  color: var(--dv-primary);
  filter: drop-shadow(0 0 4px var(--dv-primary-glow));
}

.empty-layers {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  gap: 10px;
}

.empty-layers .el-icon {
  animation: breathe 3s ease-in-out infinite;
}

.empty-layers p {
  font-size: 12px;
  color: var(--dv-text-muted);
}
</style>
