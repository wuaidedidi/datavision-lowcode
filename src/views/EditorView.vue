<template>
  <div class="editor-page">
    <!-- 顶部工具栏 -->
    <header class="editor-toolbar">
      <div class="toolbar-left">
        <div class="toolbar-logo">
          <el-icon :size="22" color="#409eff"><DataAnalysis /></el-icon>
          <span class="logo-text">DataVision</span>
        </div>
        <el-divider direction="vertical" />
        <div class="toolbar-actions">
          <el-tooltip content="撤销 (Ctrl+Z)" placement="bottom">
            <el-button text @click="editorStore.undo()" :disabled="editorStore.historyIndex <= 0">
              <el-icon><RefreshLeft /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="重做 (Ctrl+Y)" placement="bottom">
            <el-button text @click="editorStore.redo()" :disabled="editorStore.historyIndex >= editorStore.history.length - 1">
              <el-icon><RefreshRight /></el-icon>
            </el-button>
          </el-tooltip>
          <el-divider direction="vertical" />
          <el-tooltip content="保存项目" placement="bottom">
            <el-button text @click="handleSave">
              <el-icon><FolderChecked /></el-icon>
              <span class="btn-text">保存</span>
            </el-button>
          </el-tooltip>
          <el-tooltip content="预览" placement="bottom">
            <el-button text @click="handlePreview">
              <el-icon><View /></el-icon>
              <span class="btn-text">预览</span>
            </el-button>
          </el-tooltip>
        </div>
      </div>

      <div class="toolbar-center">
        <el-slider v-model="scalePercent" :min="20" :max="200" :step="10" :format-tooltip="val => val + '%'" style="width: 150px;" @input="handleScaleChange" />
        <span class="scale-text">{{ scalePercent }}%</span>
      </div>

      <div class="toolbar-right">
        <el-tooltip content="导入项目" placement="bottom">
          <el-button text @click="handleImport">
            <el-icon><Upload /></el-icon>
            <span class="btn-text">导入</span>
          </el-button>
        </el-tooltip>
        <el-tooltip content="导出项目" placement="bottom">
          <el-button text @click="handleExport">
            <el-icon><Download /></el-icon>
            <span class="btn-text">导出</span>
          </el-button>
        </el-tooltip>
        <el-divider direction="vertical" />
        <el-tooltip content="画布设置" placement="bottom">
          <el-button text @click="showCanvasSettings = true">
            <el-icon><Setting /></el-icon>
          </el-button>
        </el-tooltip>
        <el-divider direction="vertical" />
        <el-dropdown trigger="click" @command="handleUserCommand">
          <div class="user-info">
            <el-avatar :size="28" style="background: linear-gradient(135deg, #409eff, #67c23a);">
              {{ authStore.currentUser?.nickname?.charAt(0) || 'U' }}
            </el-avatar>
            <span class="user-name">{{ authStore.currentUser?.nickname || '用户' }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">
                <el-icon><User /></el-icon> 个人中心
              </el-dropdown-item>
              <el-dropdown-item command="clear" divided>
                <el-icon><Delete /></el-icon> 清空画布
              </el-dropdown-item>
              <el-dropdown-item command="logout" divided>
                <el-icon><SwitchButton /></el-icon> 退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>

    <!-- 主内容区 -->
    <div class="editor-body">
      <!-- 左侧组件面板 -->
      <aside class="editor-sidebar left-panel">
        <ComponentPanel />
      </aside>

      <!-- 中间画布 -->
      <main class="editor-canvas-wrap" ref="canvasWrapRef" @click.self="editorStore.clearSelection()">
        <CanvasArea />
      </main>

      <!-- 右侧属性面板 -->
      <aside class="editor-sidebar right-panel">
        <PropertyPanel />
      </aside>
    </div>

    <!-- 画布设置弹窗 -->
    <el-dialog v-model="showCanvasSettings" title="画布设置" width="480px" destroy-on-close>
      <el-form label-width="100px" label-position="left">
        <el-form-item label="画布宽度">
          <el-input-number v-model="canvasSettingsForm.width" :min="800" :max="7680" :step="10" />
        </el-form-item>
        <el-form-item label="画布高度">
          <el-input-number v-model="canvasSettingsForm.height" :min="600" :max="4320" :step="10" />
        </el-form-item>
        <el-form-item label="背景颜色">
          <el-color-picker v-model="canvasSettingsForm.backgroundColor" show-alpha />
        </el-form-item>
        <el-form-item label="背景图片">
          <div class="bg-upload-area">
            <input ref="canvasBgInput" type="file" accept="image/*" style="display:none" @change="handleCanvasBgUpload" />
            <el-button @click="$refs.canvasBgInput.click()">选择图片</el-button>
            <el-button v-if="canvasSettingsForm.backgroundImage" type="danger" text @click="canvasSettingsForm.backgroundImage = ''">清除</el-button>
          </div>
          <div v-if="canvasSettingsForm.backgroundImage" class="bg-preview">
            <img :src="canvasSettingsForm.backgroundImage" alt="背景预览" />
          </div>
        </el-form-item>
        <el-form-item label="显示网格">
          <el-switch v-model="canvasSettingsForm.showGrid" />
        </el-form-item>
        <el-form-item label="网格大小">
          <el-input-number v-model="canvasSettingsForm.gridSize" :min="10" :max="100" :step="5" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCanvasSettings = false">取消</el-button>
        <el-button type="primary" @click="applyCanvasSettings">应用</el-button>
      </template>
    </el-dialog>

    <!-- 个人中心弹窗 -->
    <el-dialog v-model="showProfile" title="个人中心" width="480px" destroy-on-close>
      <el-form label-width="80px" label-position="left">
        <el-form-item label="用户名">
          <el-input :model-value="authStore.currentUser?.username" disabled />
        </el-form-item>
        <el-form-item label="昵称">
          <el-input v-model="profileForm.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="修改密码">
          <el-input v-model="profileForm.oldPassword" type="password" placeholder="当前密码" show-password style="margin-bottom: 8px;" />
          <el-input v-model="profileForm.newPassword" type="password" placeholder="新密码（至少6位）" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showProfile = false">取消</el-button>
        <el-button type="primary" @click="handleProfileSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 隐藏的导入文件 input -->
    <input ref="importInput" type="file" accept=".json" style="display:none" @change="handleImportFile" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useEditorStore } from '@/stores/editor'
import { useAuthStore } from '@/stores/auth'
import { ElMessage, ElMessageBox } from 'element-plus'
import ComponentPanel from '@/components/panels/ComponentPanel.vue'
import PropertyPanel from '@/components/panels/PropertyPanel.vue'
import CanvasArea from '@/components/canvas/CanvasArea.vue'
import logger from '@/utils/logger'

const router = useRouter()
const editorStore = useEditorStore()
const authStore = useAuthStore()

const showCanvasSettings = ref(false)
const showProfile = ref(false)
const importInput = ref(null)

const scalePercent = computed({
  get: () => Math.round(editorStore.scale * 100),
  set: () => {}
})

const canvasSettingsForm = reactive({ ...editorStore.canvasConfig })
const profileForm = reactive({ nickname: '', oldPassword: '', newPassword: '' })

const canvasWrapRef = ref(null)

onMounted(() => {
  editorStore.initHistory()
  document.addEventListener('keydown', handleKeydown)
  // 自动计算缩放比例，让画布填满中间区域
  nextTick(() => {
    if (canvasWrapRef.value) {
      const wrapRect = canvasWrapRef.value.getBoundingClientRect()
      const padding = 40 // 上下左右留白
      const scaleX = (wrapRect.width - padding * 2) / editorStore.canvasConfig.width
      const scaleY = (wrapRect.height - padding * 2) / editorStore.canvasConfig.height
      const fitScale = Math.min(scaleX, scaleY, 1) // 不超过 100%
      editorStore.setScale(Math.round(fitScale * 100) / 100)
      scalePercent.value = Math.round(fitScale * 100)
    }
  })
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})

function handleKeydown(e) {
  if (e.ctrlKey && e.key === 'z') {
    e.preventDefault()
    editorStore.undo()
  }
  if (e.ctrlKey && e.key === 'y') {
    e.preventDefault()
    editorStore.redo()
  }
  if (e.key === 'Delete' && editorStore.selectedWidgetId) {
    editorStore.removeWidget()
  }
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault()
    handleSave()
  }
}

function handleScaleChange(val) {
  editorStore.setScale(val / 100)
}

function handleSave() {
  const data = editorStore.exportProject()
  localStorage.setItem('datavision_project', data)
  ElMessage.success('项目已保存到本地')
  logger.info('项目已保存')
}

function handlePreview() {
  try {
    // 清除旧的预览数据
    localStorage.removeItem('datavision_preview')

    // 构建精简的预览数据（去除冗余的 staticData 避免超出 localStorage 配额）
    const previewData = {
      version: '1.0.0',
      canvasConfig: editorStore.canvasConfig,
      widgets: editorStore.widgets.map(w => {
        const widget = { ...w }
        // 图表组件: chartOption 已包含完整配置，staticData 是重复数据
        if (widget.type === 'chart' && widget.dataSource?.staticData) {
          widget.dataSource = { ...widget.dataSource, staticData: '' }
        }
        return widget
      })
    }

    // 使用紧凑 JSON（不带缩进），减小数据体积
    localStorage.setItem('datavision_preview', JSON.stringify(previewData))
    window.open(router.resolve({ name: 'Preview' }).href, '_blank')
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      ElMessage.error('预览数据过大，请减少组件数量或图表数据量后重试')
      logger.error('预览失败: localStorage 配额超限', { error: e.message })
    } else {
      ElMessage.error('预览失败: ' + e.message)
      logger.error('预览失败', { error: e })
    }
  }
}

function handleExport() {
  const data = editorStore.exportProject()
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `datavision_project_${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('项目已导出')
}

function handleImport() {
  importInput.value?.click()
}

function handleImportFile(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    const result = editorStore.importProject(ev.target.result)
    if (result.success) {
      ElMessage.success('项目导入成功')
    } else {
      ElMessage.error(result.message)
    }
  }
  reader.readAsText(file)
  e.target.value = ''
}

function handleCanvasBgUpload(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const MAX_SIZE = 2 * 1024 * 1024 // 2MB
  if (file.size > MAX_SIZE) {
    ElMessage.error(`背景图片不能超过 2MB，当前 ${(file.size / 1024 / 1024).toFixed(1)}MB`)
    e.target.value = ''
    return
  }
  const reader = new FileReader()
  reader.onload = (ev) => {
    canvasSettingsForm.backgroundImage = ev.target.result
  }
  reader.readAsDataURL(file)
}

function applyCanvasSettings() {
  editorStore.updateCanvasConfig({ ...canvasSettingsForm })
  showCanvasSettings.value = false
  ElMessage.success('画布设置已应用')
}

function handleUserCommand(cmd) {
  if (cmd === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      authStore.logout()
      router.push('/login')
    }).catch(() => {})
  } else if (cmd === 'clear') {
    ElMessageBox.confirm('确定要清空画布吗？此操作不可恢复。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      editorStore.clearCanvas()
      ElMessage.success('画布已清空')
    }).catch(() => {})
  } else if (cmd === 'profile') {
    profileForm.nickname = authStore.currentUser?.nickname || ''
    profileForm.oldPassword = ''
    profileForm.newPassword = ''
    showProfile.value = true
  }
}

function handleProfileSave() {
  const updates = {}
  if (profileForm.nickname && profileForm.nickname !== authStore.currentUser?.nickname) {
    updates.nickname = profileForm.nickname
  }
  if (profileForm.newPassword) {
    if (!profileForm.oldPassword) {
      ElMessage.error('请输入当前密码')
      return
    }
    if (profileForm.newPassword.length < 6) {
      ElMessage.error('新密码至少 6 个字符')
      return
    }
    // 验证旧密码
    const users = JSON.parse(localStorage.getItem('datavision_users') || '[]')
    const user = users.find(u => u.username === authStore.currentUser?.username)
    if (!user || user.password !== profileForm.oldPassword) {
      ElMessage.error('当前密码不正确')
      return
    }
    updates.password = profileForm.newPassword
  }
  if (Object.keys(updates).length === 0) {
    ElMessage.info('没有修改内容')
    return
  }
  authStore.updateProfile(updates)
  showProfile.value = false
  ElMessage.success('个人信息已更新')
}

// 自动加载上次保存的项目
onMounted(() => {
  const saved = localStorage.getItem('datavision_project')
  if (saved) {
    try {
      editorStore.importProject(saved)
      logger.info('已加载上次保存的项目')
    } catch (e) {
      logger.warn('加载项目失败', { error: e.message })
    }
  }
})
</script>

<style scoped>
.editor-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--dv-bg-deep);
  overflow: hidden;
}

/* ======== 顶部工具栏 ======== */
.editor-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 52px;
  padding: 0 20px;
  background: linear-gradient(180deg, var(--dv-bg-card) 0%, var(--dv-bg-main) 100%);
  border-bottom: 1px solid var(--dv-border);
  flex-shrink: 0;
  z-index: 100;
  position: relative;
}

/* 工具栏底部发光线 */
.editor-toolbar::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--dv-primary), transparent);
  opacity: 0.4;
}

.toolbar-left, .toolbar-right {
  display: flex;
  align-items: center;
  gap: 6px;
}

.toolbar-center {
  display: flex;
  align-items: center;
  gap: 14px;
}

.toolbar-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: default;
}

.logo-text {
  font-size: 17px;
  font-weight: 700;
  background: var(--dv-gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 1.5px;
  text-shadow: none;
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.scale-text {
  font-size: 12px;
  color: var(--dv-primary);
  font-weight: 600;
  min-width: 40px;
  font-variant-numeric: tabular-nums;
}

.btn-text {
  margin-left: 5px;
  font-size: 13px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid var(--dv-border);
  transition: all 0.25s;
}

.user-info:hover {
  background: var(--dv-bg-hover);
  border-color: var(--dv-border-active);
  box-shadow: var(--dv-glow-sm);
}

.user-name {
  font-size: 13px;
  color: var(--dv-text-primary);
}

/* 工具栏按钮 */
.editor-toolbar :deep(.el-button) {
  color: var(--dv-text-secondary);
  padding: 7px 12px;
  border-radius: 6px;
  transition: all 0.2s;
  position: relative;
}

.editor-toolbar :deep(.el-button:hover) {
  color: var(--dv-primary);
  background: var(--dv-bg-hover);
}

.editor-toolbar :deep(.el-button:not(.is-disabled):hover .el-icon) {
  filter: drop-shadow(0 0 4px var(--dv-primary-glow));
}

.editor-toolbar :deep(.el-divider--vertical) {
  border-color: var(--dv-border);
  margin: 0 10px;
  height: 18px;
}

.editor-toolbar :deep(.el-slider__runway) {
  height: 4px;
}

.editor-toolbar :deep(.el-slider__button) {
  width: 14px;
  height: 14px;
}

/* ======== 主内容区 ======== */
.editor-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* ======== 侧边栏 ======== */
.editor-sidebar {
  width: 272px;
  flex-shrink: 0;
  background: var(--dv-bg-main);
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
}

.left-panel {
  border-right: 1px solid var(--dv-border);
}

/* 侧边栏顶部渐变光线 */
.left-panel::before,
.right-panel::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--dv-primary), transparent);
  opacity: 0.3;
  z-index: 1;
}

.right-panel {
  width: 310px;
  border-right: none;
  border-left: 1px solid var(--dv-border);
  overflow: hidden;
}

/* ======== 画布容器 ======== */
.editor-canvas-wrap {
  flex: 1;
  overflow: auto;
  background:
    radial-gradient(ellipse at center, rgba(0, 212, 255, 0.03) 0%, transparent 70%),
    var(--dv-bg-deep);
  position: relative;
}

/* ======== 背景上传 ======== */
.bg-upload-area {
  display: flex;
  gap: 8px;
  align-items: center;
}

.bg-preview {
  margin-top: 8px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid var(--dv-border);
}

.bg-preview img {
  width: 100%;
  max-height: 120px;
  object-fit: cover;
  display: block;
}
</style>
