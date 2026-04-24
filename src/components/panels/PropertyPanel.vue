<template>
  <div class="property-panel">
    <template v-if="editorStore.selectedWidget">
      <div class="panel-header">
        <span class="component-type">{{ editorStore.selectedWidget.label || editorStore.selectedWidget.type }}</span>
        <div class="header-actions">
          <el-tooltip content="复制" placement="top">
            <el-button text size="small" @click="editorStore.duplicateWidget(editorStore.selectedWidgetId)">
              <el-icon><CopyDocument /></el-icon>
            </el-button>
          </el-tooltip>
          <el-tooltip content="删除" placement="top">
            <el-button text size="small" type="danger" @click="editorStore.removeWidget()">
              <el-icon><Delete /></el-icon>
            </el-button>
          </el-tooltip>
        </div>
      </div>

      <el-tabs v-model="activeTab" class="prop-tabs">
        <!-- 属性标签 -->
        <el-tab-pane label="属性" name="props">
          <div class="prop-scroll">
            <!-- 文本属性 -->
            <template v-if="widget.type === 'text'">
              <PropSection title="文本内容">
                <el-input v-model="widget.props.content" type="textarea" :rows="3" @change="saveSnapshot" />
              </PropSection>
              <PropSection title="字体设置">
                <PropRow label="字号">
                  <el-input-number v-model="widget.props.fontSize" :min="12" :max="200" size="small" @change="saveSnapshot" />
                </PropRow>
                <PropRow label="颜色">
                  <el-color-picker v-model="widget.props.color" show-alpha size="small" @change="saveSnapshot" />
                </PropRow>
                <PropRow label="字重">
                  <el-select v-model="widget.props.fontWeight" size="small" @change="saveSnapshot">
                    <el-option label="正常" value="normal" />
                    <el-option label="粗体" value="bold" />
                    <el-option label="细体" value="300" />
                  </el-select>
                </PropRow>
                <PropRow label="字体">
                  <el-select v-model="widget.props.fontFamily" size="small" @change="saveSnapshot">
                    <el-option label="微软雅黑" value="Microsoft YaHei" />
                    <el-option label="宋体" value="SimSun" />
                    <el-option label="黑体" value="SimHei" />
                    <el-option label="Arial" value="Arial" />
                    <el-option label="Inter" value="Inter" />
                  </el-select>
                </PropRow>
                <PropRow label="对齐">
                  <el-radio-group v-model="widget.props.textAlign" size="small" @change="saveSnapshot">
                    <el-radio-button value="left">左</el-radio-button>
                    <el-radio-button value="center">中</el-radio-button>
                    <el-radio-button value="right">右</el-radio-button>
                  </el-radio-group>
                </PropRow>
                <PropRow label="行高">
                  <el-input-number v-model="widget.props.lineHeight" :min="1" :max="3" :step="0.1" :precision="1" size="small" @change="saveSnapshot" />
                </PropRow>
                <PropRow label="字距">
                  <el-input-number v-model="widget.props.letterSpacing" :min="0" :max="20" size="small" @change="saveSnapshot" />
                </PropRow>
              </PropSection>
            </template>

            <!-- 跑马灯属性 -->
            <template v-if="widget.type === 'marquee'">
              <PropSection title="跑马灯内容">
                <el-input v-model="widget.props.content" type="textarea" :rows="3" @change="saveSnapshot" />
              </PropSection>
              <PropSection title="滚动设置">
                <PropRow label="速度">
                  <el-slider v-model="widget.props.speed" :min="10" :max="300" :step="5" @change="saveSnapshot" />
                </PropRow>
                <PropRow label="方向">
                  <el-select v-model="widget.props.direction" size="small" @change="saveSnapshot">
                    <el-option label="向左" value="left" />
                    <el-option label="向右" value="right" />
                  </el-select>
                </PropRow>
                <PropRow label="悬停暂停">
                  <el-switch v-model="widget.props.pauseOnHover" @change="saveSnapshot" />
                </PropRow>
              </PropSection>
              <PropSection title="字体设置">
                <PropRow label="字号">
                  <el-input-number v-model="widget.props.fontSize" :min="12" :max="100" size="small" @change="saveSnapshot" />
                </PropRow>
                <PropRow label="颜色">
                  <el-color-picker v-model="widget.props.color" show-alpha size="small" @change="saveSnapshot" />
                </PropRow>
                <PropRow label="字重">
                  <el-select v-model="widget.props.fontWeight" size="small" @change="saveSnapshot">
                    <el-option label="正常" value="normal" />
                    <el-option label="粗体" value="bold" />
                  </el-select>
                </PropRow>
              </PropSection>
            </template>

            <!-- 图表属性 -->
            <template v-if="widget.type === 'chart'">
              <PropSection title="图表类型">
                <el-select v-model="widget.props.chartType" size="small" @change="handleChartTypeChange">
                  <el-option v-for="ct in CHART_TYPES" :key="ct.value" :label="ct.label" :value="ct.value" />
                </el-select>
              </PropSection>
              <PropSection title="图表标题">
                <el-input v-model="chartTitle" placeholder="图表标题" size="small" @change="updateChartTitle" />
              </PropSection>
              <PropSection title="ECharts 配置 (JSON)">
                <div class="json-editor-wrap">
                  <el-input v-model="chartOptionJson" type="textarea" :rows="12" spellcheck="false" class="code-textarea" @blur="applyChartOption" />
                </div>
                <div class="json-actions">
                  <el-button size="small" @click="formatJson">格式化</el-button>
                  <el-button size="small" type="primary" @click="applyChartOption">应用</el-button>
                </div>
              </PropSection>
            </template>

            <!-- 容器属性 -->
            <template v-if="widget.type === 'container'">
              <PropSection title="容器背景">
                <PropRow label="背景图片">
                  <div style="display:flex;gap:8px;align-items:center;">
                    <input ref="containerBgInput" type="file" accept="image/*" style="display:none" @change="handleContainerBg" />
                    <el-button size="small" @click="$refs.containerBgInput.click()">选择图片</el-button>
                    <el-button v-if="widget.props.backgroundImage" size="small" type="danger" text @click="widget.props.backgroundImage = ''; saveSnapshot()">清除</el-button>
                  </div>
                </PropRow>
                <PropRow label="填充方式">
                  <el-select v-model="widget.props.backgroundSize" size="small" @change="saveSnapshot">
                    <el-option label="覆盖" value="cover" />
                    <el-option label="包含" value="contain" />
                    <el-option label="拉伸" value="100% 100%" />
                  </el-select>
                </PropRow>
                <PropRow label="溢出处理">
                  <el-select v-model="widget.props.overflow" size="small" @change="saveSnapshot">
                    <el-option label="隐藏" value="hidden" />
                    <el-option label="滚动" value="auto" />
                    <el-option label="显示" value="visible" />
                  </el-select>
                </PropRow>
              </PropSection>
            </template>

            <!-- 图片属性 -->
            <template v-if="widget.type === 'image'">
              <PropSection title="图片设置">
                <PropRow label="图片来源">
                  <div style="display:flex;gap:8px;align-items:center;">
                    <input ref="imageInput" type="file" accept="image/*" style="display:none" @change="handleImageUpload" />
                    <el-button size="small" @click="$refs.imageInput.click()">上传图片</el-button>
                  </div>
                </PropRow>
                <PropRow label="图片URL">
                  <el-input v-model="widget.props.src" size="small" placeholder="输入图片URL" @change="saveSnapshot" />
                </PropRow>
                <PropRow label="填充方式">
                  <el-select v-model="widget.props.fit" size="small" @change="saveSnapshot">
                    <el-option label="包含" value="contain" />
                    <el-option label="覆盖" value="cover" />
                    <el-option label="填充" value="fill" />
                    <el-option label="无" value="none" />
                  </el-select>
                </PropRow>
              </PropSection>
            </template>
          </div>
        </el-tab-pane>

        <!-- 样式标签 -->
        <el-tab-pane label="样式" name="style">
          <div class="prop-scroll">
            <PropSection title="位置与大小">
              <PropRow label="X">
                <el-input-number v-model="widget.style.left" :step="1" size="small" @change="saveSnapshot" />
              </PropRow>
              <PropRow label="Y">
                <el-input-number v-model="widget.style.top" :step="1" size="small" @change="saveSnapshot" />
              </PropRow>
              <PropRow label="宽度">
                <el-input-number v-model="widget.style.width" :min="20" :step="1" size="small" @change="saveSnapshot" />
              </PropRow>
              <PropRow label="高度">
                <el-input-number v-model="widget.style.height" :min="20" :step="1" size="small" @change="saveSnapshot" />
              </PropRow>
              <PropRow label="旋转">
                <el-slider v-model="widget.style.rotate" :min="0" :max="360" :step="1" @change="saveSnapshot" />
              </PropRow>
            </PropSection>

            <PropSection title="背景">
              <PropRow label="背景色">
                <el-color-picker v-model="widget.style.backgroundColor" show-alpha size="small" @change="saveSnapshot" />
              </PropRow>
              <PropRow label="透明度">
                <el-slider v-model="widget.style.opacity" :min="0" :max="1" :step="0.05" @change="saveSnapshot" />
              </PropRow>
            </PropSection>

            <PropSection title="边框">
              <PropRow label="宽度">
                <el-input-number v-model="widget.style.borderWidth" :min="0" :max="20" size="small" @change="saveSnapshot" />
              </PropRow>
              <PropRow label="颜色">
                <el-color-picker v-model="widget.style.borderColor" show-alpha size="small" @change="saveSnapshot" />
              </PropRow>
              <PropRow label="样式">
                <el-select v-model="widget.style.borderStyle" size="small" @change="saveSnapshot">
                  <el-option label="实线" value="solid" />
                  <el-option label="虚线" value="dashed" />
                  <el-option label="点线" value="dotted" />
                </el-select>
              </PropRow>
              <PropRow label="圆角">
                <el-input-number v-model="widget.style.borderRadius" :min="0" :max="200" size="small" @change="saveSnapshot" />
              </PropRow>
            </PropSection>

            <PropSection title="阴影">
              <PropRow label="X偏移">
                <el-input-number v-model="widget.style.shadowX" size="small" @change="saveSnapshot" />
              </PropRow>
              <PropRow label="Y偏移">
                <el-input-number v-model="widget.style.shadowY" size="small" @change="saveSnapshot" />
              </PropRow>
              <PropRow label="模糊">
                <el-input-number v-model="widget.style.shadowBlur" :min="0" :max="100" size="small" @change="saveSnapshot" />
              </PropRow>
              <PropRow label="颜色">
                <el-color-picker v-model="widget.style.shadowColor" show-alpha size="small" @change="saveSnapshot" />
              </PropRow>
            </PropSection>
          </div>
        </el-tab-pane>

        <!-- 数据源标签 -->
        <el-tab-pane label="数据" name="data">
          <div class="prop-scroll">
            <PropSection title="数据源类型">
              <el-radio-group v-model="widget.dataSource.type" @change="saveSnapshot">
                <el-radio-button value="static">静态数据</el-radio-button>
                <el-radio-button value="api">接口数据</el-radio-button>
              </el-radio-group>
            </PropSection>

            <template v-if="widget.dataSource.type === 'static'">
              <PropSection title="JSON 数据模板">
                <el-input v-model="widget.dataSource.staticData" type="textarea" :rows="10" spellcheck="false" class="code-textarea" @change="saveSnapshot" />
                <div class="json-actions">
                  <el-button size="small" @click="formatStaticData">格式化</el-button>
                  <el-button size="small" type="primary" @click="applyStaticData">应用</el-button>
                </div>
              </PropSection>
            </template>

            <template v-if="widget.dataSource.type === 'api'">
              <PropSection title="接口配置">
                <div class="demo-fill-bar">
                  <el-button size="small" type="success" @click="fillDemoApi" class="demo-fill-btn">
                    <el-icon><MagicStick /></el-icon>
                    一键填充示例
                  </el-button>
                </div>
                <PropRow label="请求地址">
                  <el-input v-model="widget.dataSource.apiUrl" size="small" placeholder="https://api.example.com/data" @change="saveSnapshot" />
                </PropRow>
                <PropRow label="请求方法">
                  <el-select v-model="widget.dataSource.apiMethod" size="small" @change="saveSnapshot">
                    <el-option label="GET" value="GET" />
                    <el-option label="POST" value="POST" />
                    <el-option label="PUT" value="PUT" />
                  </el-select>
                </PropRow>
                <PropRow label="请求头">
                  <el-input v-model="widget.dataSource.apiHeaders" type="textarea" :rows="3" placeholder='{"Authorization":"Bearer xxx"}' spellcheck="false" class="code-textarea" @change="saveSnapshot" />
                </PropRow>
                <PropRow label="数据字段">
                  <el-input v-model="widget.dataSource.dataField" size="small" placeholder="data.list (用.分隔)" @change="saveSnapshot" />
                </PropRow>
                <PropRow label="刷新间隔">
                  <el-input-number v-model="widget.dataSource.refreshInterval" :min="0" :max="3600" :step="5" size="small" @change="saveSnapshot" />
                  <span class="unit-text">秒 (0=不刷新)</span>
                </PropRow>
              </PropSection>
              <PropSection title="接口测试">
                <el-button size="small" type="primary" @click="testApi" :loading="apiTesting">
                  发送测试请求
                </el-button>
                <div v-if="apiTestResult" class="api-result">
                  <pre>{{ apiTestResult }}</pre>
                </div>
              </PropSection>
            </template>
          </div>
        </el-tab-pane>
      </el-tabs>
    </template>

    <!-- 无选中状态 -->
    <template v-else>
      <div class="empty-panel">
        <el-icon :size="48" color="#6e7681"><Pointer /></el-icon>
        <p class="empty-title">未选中组件</p>
        <p class="empty-desc">点击画布上的组件进行编辑<br/>或从左侧拖拽添加新组件</p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useEditorStore } from '@/stores/editor'
import { CHART_TYPES } from '@/utils/constants'
import { getDefaultChartOption } from '@/config/widgetConfig'
import { validateJSON } from '@/utils/validator'
import { ElMessage } from 'element-plus'
import logger from '@/utils/logger'
import PropSection from './PropSection.vue'
import PropRow from './PropRow.vue'

const editorStore = useEditorStore()
const activeTab = ref('props')
const apiTesting = ref(false)
const apiTestResult = ref('')

const widget = computed(() => editorStore.selectedWidget)

// 图表配置 JSON 字符串
const chartOptionJson = ref('')
const chartTitle = ref('')

watch(() => editorStore.selectedWidgetId, () => {
  if (widget.value?.type === 'chart') {
    chartOptionJson.value = JSON.stringify(widget.value.chartOption || {}, null, 2)
    chartTitle.value = widget.value.chartOption?.title?.text || ''
  }
  apiTestResult.value = ''
}, { immediate: true })

function saveSnapshot() {
  editorStore.updateWidgetWithSnapshot(widget.value.id, {})
}

function handleChartTypeChange(newType) {
  const newOption = getDefaultChartOption(newType)
  editorStore.updateWidgetWithSnapshot(widget.value.id, { chartOption: newOption })
  chartOptionJson.value = JSON.stringify(newOption, null, 2)
  chartTitle.value = newOption?.title?.text || ''
}

function updateChartTitle() {
  if (!widget.value?.chartOption) return
  widget.value.chartOption.title = { ...(widget.value.chartOption.title || {}), text: chartTitle.value }
  saveSnapshot()
}

function applyChartOption() {
  try {
    const parsed = JSON.parse(chartOptionJson.value)
    editorStore.updateWidgetWithSnapshot(widget.value.id, { chartOption: parsed })
    ElMessage.success('图表配置已应用')
  } catch (e) {
    ElMessage.error('JSON 格式错误，请检查配置')
  }
}

function formatJson() {
  try {
    const parsed = JSON.parse(chartOptionJson.value)
    chartOptionJson.value = JSON.stringify(parsed, null, 2)
  } catch {
    ElMessage.error('JSON 格式错误，无法格式化')
  }
}

function formatStaticData() {
  try {
    const parsed = JSON.parse(widget.value.dataSource.staticData)
    widget.value.dataSource.staticData = JSON.stringify(parsed, null, 2)
  } catch {
    // 非 JSON 格式的静态数据
  }
}

function applyStaticData() {
  if (widget.value.type === 'chart') {
    try {
      const parsed = JSON.parse(widget.value.dataSource.staticData)
      editorStore.updateWidgetWithSnapshot(widget.value.id, { chartOption: parsed })
      chartOptionJson.value = JSON.stringify(parsed, null, 2)
      ElMessage.success('数据已应用到图表')
    } catch {
      ElMessage.error('JSON 格式错误')
    }
  } else if (widget.value.type === 'text' || widget.value.type === 'marquee') {
    widget.value.props.content = widget.value.dataSource.staticData
    saveSnapshot()
    ElMessage.success('数据已应用')
  } else {
    saveSnapshot()
    ElMessage.success('数据已保存')
  }
}

function handleContainerBg(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    widget.value.props.backgroundImage = ev.target.result
    saveSnapshot()
  }
  reader.readAsDataURL(file)
}

function handleImageUpload(e) {
  const file = e.target.files?.[0]
  if (!file) return
  const MAX_SIZE = 1 * 1024 * 1024 // 1MB
  if (file.size > MAX_SIZE) {
    ElMessage.error(`图片不能超过 1MB，当前 ${(file.size / 1024 / 1024).toFixed(1)}MB`)
    e.target.value = ''
    return
  }
  const reader = new FileReader()
  reader.onload = (ev) => {
    widget.value.props.src = ev.target.result
    saveSnapshot()
  }
  reader.readAsDataURL(file)
}

function fillDemoApi() {
  widget.value.dataSource.apiUrl = 'https://randomuser.me/api/?results=5'
  widget.value.dataSource.apiMethod = 'GET'
  widget.value.dataSource.apiHeaders = '{}'
  widget.value.dataSource.dataField = 'results'
  widget.value.dataSource.refreshInterval = 30
  saveSnapshot()
  ElMessage.success('已填充示例接口（RandomUser API），点击“测试请求”即可验证')
}

async function testApi() {
  const url = widget.value.dataSource.apiUrl
  if (!url) {
    ElMessage.error('请输入接口地址')
    return
  }
  apiTesting.value = true
  apiTestResult.value = ''
  try {
    // 通过 Vite 开发服务器代理避免 CORS 问题
    const proxyUrl = `/api-proxy/${encodeURIComponent(url)}`
    const resp = await fetch(proxyUrl)
    const data = await resp.json()
    apiTestResult.value = JSON.stringify(data, null, 2).slice(0, 2000)
    ElMessage.success('请求成功')
  } catch (e) {
    apiTestResult.value = `请求失败: ${e.message}`
    ElMessage.error('接口请求失败，请检查地址和网络')
    logger.error('API测试失败', { url, error: e.message })
  } finally {
    apiTesting.value = false
  }
}
</script>

<style scoped>
.property-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--dv-border);
  background: var(--dv-gradient-surface);
}

.component-type {
  font-size: 14px;
  font-weight: 600;
  color: var(--dv-primary);
  text-shadow: 0 0 10px var(--dv-primary-glow);
}

.header-actions {
  display: flex;
  gap: 4px;
}

.prop-tabs {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.prop-tabs :deep(.el-tabs__header) {
  margin: 0;
  padding: 0 16px;
}

.prop-tabs :deep(.el-tabs__content) {
  flex: 1;
  overflow: hidden;
}

.prop-tabs :deep(.el-tab-pane) {
  height: 100%;
}

.prop-scroll {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 8px 0;
}

/* ======== JSON 编辑器 ======== */
.code-textarea :deep(.el-textarea__inner) {
  font-family: 'Consolas', 'Monaco', 'Fira Code', monospace !important;
  font-size: 12px;
  background: var(--dv-bg-dark) !important;
  color: var(--dv-accent) !important;
  border: 1px solid var(--dv-border) !important;
  line-height: 1.6;
  border-radius: 6px;
}

.code-textarea :deep(.el-textarea__inner:focus) {
  border-color: var(--dv-primary) !important;
  box-shadow: 0 0 0 3px var(--dv-primary-glow), inset 0 0 20px rgba(0, 212, 255, 0.03) !important;
}

.json-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  padding: 0 16px;
}

.json-editor-wrap {
  padding: 0 16px;
}

.unit-text {
  font-size: 11px;
  color: var(--dv-text-muted);
  margin-left: 4px;
}

/* ======== API 测试结果 ======== */
.api-result {
  margin-top: 8px;
  padding: 8px 16px;
}

.api-result pre {
  background: var(--dv-bg-dark);
  border: 1px solid var(--dv-border);
  border-radius: 6px;
  padding: 12px;
  font-size: 11px;
  color: var(--dv-accent);
  max-height: 200px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
  font-family: 'Consolas', monospace;
}

/* ======== 空状态 ======== */
.empty-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 14px;
  padding: 40px;
}

.empty-panel .el-icon {
  color: var(--dv-text-muted);
  animation: breathe 3s ease-in-out infinite;
}

.empty-title {
  font-size: 16px;
  color: var(--dv-text-secondary);
  font-weight: 500;
}

.empty-desc {
  font-size: 13px;
  color: var(--dv-text-muted);
  text-align: center;
  line-height: 1.8;
}

/* ======== 修复 el-select 和 el-input-number 溢出 ======== */
.property-panel :deep(.el-select) {
  width: 100% !important;
  max-width: 100%;
}

.property-panel :deep(.el-input-number) {
  width: 100%;
}

.property-panel :deep(.el-input-number--small) {
  width: 100%;
}

.demo-fill-bar {
  margin-bottom: 12px;
}

.demo-fill-btn {
  width: 100%;
  border-radius: 6px;
  font-weight: 500;
}
</style>
