import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { CANVAS_CONFIG, WIDGET_TYPES } from '@/utils/constants'
import { getDefaultWidgetConfig } from '@/config/widgetConfig'
import logger from '@/utils/logger'

export const useEditorStore = defineStore('editor', () => {
  // 画布配置
  const canvasConfig = ref({ ...CANVAS_CONFIG })
  // 组件列表
  const widgets = ref([])
  // 当前选中的组件 ID
  const selectedWidgetId = ref(null)
  // 画布缩放比例
  const scale = ref(0.6)
  // 历史记录
  const history = ref([])
  const historyIndex = ref(-1)
  const maxHistory = 50

  // 当前选中的组件
  const selectedWidget = computed(() => {
    if (!selectedWidgetId.value) return null
    return widgets.value.find(w => w.id === selectedWidgetId.value) || null
  })

  // 生成唯一 ID
  function generateId() {
    return 'w_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8)
  }

  // 保存历史快照
  function saveSnapshot() {
    const snapshot = JSON.parse(JSON.stringify({ widgets: widgets.value, canvasConfig: canvasConfig.value }))
    // 删除当前位置之后的历史
    if (historyIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, historyIndex.value + 1)
    }
    history.value.push(snapshot)
    if (history.value.length > maxHistory) {
      history.value.shift()
    }
    historyIndex.value = history.value.length - 1
  }

  // 撤销
  function undo() {
    if (historyIndex.value > 0) {
      historyIndex.value--
      const snapshot = history.value[historyIndex.value]
      widgets.value = JSON.parse(JSON.stringify(snapshot.widgets))
      canvasConfig.value = { ...snapshot.canvasConfig }
      logger.info('撤销操作')
    }
  }

  // 重做
  function redo() {
    if (historyIndex.value < history.value.length - 1) {
      historyIndex.value++
      const snapshot = history.value[historyIndex.value]
      widgets.value = JSON.parse(JSON.stringify(snapshot.widgets))
      canvasConfig.value = { ...snapshot.canvasConfig }
      logger.info('重做操作')
    }
  }

  // 添加组件
  function addWidget(type, options = {}) {
    const config = getDefaultWidgetConfig(type, options)
    const widget = {
      id: generateId(),
      ...config,
      // 默认放置在画布中心附近（随机偏移避免重叠）
      style: {
        ...config.style,
        left: 100 + Math.random() * 200,
        top: 100 + Math.random() * 200
      }
    }
    widgets.value.push(widget)
    selectedWidgetId.value = widget.id
    saveSnapshot()
    logger.info('添加组件', { type, id: widget.id })
    return widget
  }

  // 删除组件
  function removeWidget(id) {
    const targetId = id || selectedWidgetId.value
    if (!targetId) return
    const idx = widgets.value.findIndex(w => w.id === targetId)
    if (idx !== -1) {
      widgets.value.splice(idx, 1)
      if (selectedWidgetId.value === targetId) {
        selectedWidgetId.value = null
      }
      saveSnapshot()
      logger.info('删除组件', { id: targetId })
    }
  }

  // 选中组件
  function selectWidget(id) {
    selectedWidgetId.value = id
  }

  // 取消选中
  function clearSelection() {
    selectedWidgetId.value = null
  }

  // 更新组件属性
  function updateWidget(id, updates) {
    const widget = widgets.value.find(w => w.id === id)
    if (!widget) return
    Object.keys(updates).forEach(key => {
      if (key === 'style') {
        widget.style = { ...widget.style, ...updates.style }
      } else if (key === 'props') {
        widget.props = { ...widget.props, ...updates.props }
      } else if (key === 'dataSource') {
        widget.dataSource = { ...widget.dataSource, ...updates.dataSource }
      } else if (key === 'chartOption') {
        widget.chartOption = deepMerge(widget.chartOption || {}, updates.chartOption)
      } else {
        widget[key] = updates[key]
      }
    })
  }

  // 更新组件并保存快照
  function updateWidgetWithSnapshot(id, updates) {
    updateWidget(id, updates)
    saveSnapshot()
  }

  // 更新画布配置
  function updateCanvasConfig(updates) {
    canvasConfig.value = { ...canvasConfig.value, ...updates }
    saveSnapshot()
  }

  // 设置画布背景图
  function setCanvasBackground(imageData) {
    canvasConfig.value.backgroundImage = imageData
    saveSnapshot()
    logger.info('设置画布背景图')
  }

  // 设置缩放
  function setScale(newScale) {
    scale.value = Math.max(0.2, Math.min(2, newScale))
  }

  // 复制组件
  function duplicateWidget(id) {
    const source = widgets.value.find(w => w.id === id)
    if (!source) return
    const copy = JSON.parse(JSON.stringify(source))
    copy.id = generateId()
    copy.style.left += 30
    copy.style.top += 30
    widgets.value.push(copy)
    selectedWidgetId.value = copy.id
    saveSnapshot()
    logger.info('复制组件', { sourceId: id, newId: copy.id })
  }

  // 图层操作
  function moveWidgetUp(id) {
    const idx = widgets.value.findIndex(w => w.id === id)
    if (idx < widgets.value.length - 1) {
      const temp = widgets.value[idx]
      widgets.value[idx] = widgets.value[idx + 1]
      widgets.value[idx + 1] = temp
      saveSnapshot()
    }
  }

  function moveWidgetDown(id) {
    const idx = widgets.value.findIndex(w => w.id === id)
    if (idx > 0) {
      const temp = widgets.value[idx]
      widgets.value[idx] = widgets.value[idx - 1]
      widgets.value[idx - 1] = temp
      saveSnapshot()
    }
  }

  function moveWidgetToTop(id) {
    const idx = widgets.value.findIndex(w => w.id === id)
    if (idx !== -1 && idx < widgets.value.length - 1) {
      const [widget] = widgets.value.splice(idx, 1)
      widgets.value.push(widget)
      saveSnapshot()
    }
  }

  function moveWidgetToBottom(id) {
    const idx = widgets.value.findIndex(w => w.id === id)
    if (idx > 0) {
      const [widget] = widgets.value.splice(idx, 1)
      widgets.value.unshift(widget)
      saveSnapshot()
    }
  }

  // 锁定/解锁
  function toggleLock(id) {
    const widget = widgets.value.find(w => w.id === id)
    if (widget) {
      widget.locked = !widget.locked
      saveSnapshot()
    }
  }

  // 显示/隐藏
  function toggleVisible(id) {
    const widget = widgets.value.find(w => w.id === id)
    if (widget) {
      widget.visible = !widget.visible
      saveSnapshot()
    }
  }

  // 导出项目数据
  function exportProject() {
    return JSON.stringify({
      version: '1.0.0',
      canvasConfig: canvasConfig.value,
      widgets: widgets.value
    }, null, 2)
  }

  // 导入项目数据
  function importProject(jsonStr) {
    try {
      const data = JSON.parse(jsonStr)
      if (!data.widgets || !data.canvasConfig) {
        return { success: false, message: '无效的项目文件格式' }
      }
      canvasConfig.value = { ...CANVAS_CONFIG, ...data.canvasConfig }
      widgets.value = data.widgets
      selectedWidgetId.value = null
      saveSnapshot()
      logger.info('项目导入成功', { widgetCount: widgets.value.length })
      return { success: true }
    } catch (e) {
      logger.error('项目导入失败', { error: e.message })
      return { success: false, message: '项目文件解析失败，请检查文件格式' }
    }
  }

  // 清空画布
  function clearCanvas() {
    widgets.value = []
    selectedWidgetId.value = null
    canvasConfig.value = { ...CANVAS_CONFIG }
    saveSnapshot()
    // 同步清除 localStorage 中的保存数据，避免刷新后恢复
    localStorage.removeItem('datavision_project')
    logger.info('画布已清空')
  }

  // 初始化历史
  function initHistory() {
    saveSnapshot()
  }

  return {
    canvasConfig,
    widgets,
    selectedWidgetId,
    selectedWidget,
    scale,
    history,
    historyIndex,
    addWidget,
    removeWidget,
    selectWidget,
    clearSelection,
    updateWidget,
    updateWidgetWithSnapshot,
    updateCanvasConfig,
    setCanvasBackground,
    setScale,
    duplicateWidget,
    moveWidgetUp,
    moveWidgetDown,
    moveWidgetToTop,
    moveWidgetToBottom,
    toggleLock,
    toggleVisible,
    exportProject,
    importProject,
    clearCanvas,
    undo,
    redo,
    initHistory
  }
})

// 深度合并
function deepMerge(target, source) {
  const result = { ...target }
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] || {}, source[key])
    } else {
      result[key] = source[key]
    }
  }
  return result
}
