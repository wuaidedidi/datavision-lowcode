<template>
  <div class="chart-widget" :style="widgetStyle">
    <v-chart
      ref="chartRef"
      :option="chartOption"
      :autoresize="true"
      class="echarts-instance"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import {
  LineChart, BarChart, PieChart, ScatterChart,
  RadarChart, GaugeChart, FunnelChart, HeatmapChart,
  CandlestickChart, GraphChart, TreemapChart, SunburstChart,
  MapChart, EffectScatterChart
} from 'echarts/charts'
import {
  TitleComponent, TooltipComponent, LegendComponent,
  GridComponent, DataZoomComponent, ToolboxComponent,
  VisualMapComponent, RadarComponent, GeoComponent
} from 'echarts/components'
import logger from '@/utils/logger'

// 词云扩展 (注册到 echarts 全局)
import 'echarts-wordcloud'

// 注册 ECharts 组件
use([
  CanvasRenderer,
  LineChart, BarChart, PieChart, ScatterChart,
  RadarChart, GaugeChart, FunnelChart, HeatmapChart,
  CandlestickChart, GraphChart, TreemapChart, SunburstChart,
  MapChart, EffectScatterChart,
  TitleComponent, TooltipComponent, LegendComponent,
  GridComponent, DataZoomComponent, ToolboxComponent,
  VisualMapComponent, RadarComponent, GeoComponent
])

const props = defineProps({
  config: { type: Object, required: true },
  isPreview: { type: Boolean, default: false }
})

const chartRef = ref(null)
let refreshTimer = null

const chartOption = computed(() => {
  const opt = props.config.chartOption || {}
  const options = {
    ...opt,
    backgroundColor: 'transparent',
    animation: true
  }

  // 修复词云颜色函数无法序列化的问题
  if (props.config.props?.chartType === 'wordCloud' && options.series?.[0]?.type === 'wordCloud') {
    if (!options.series[0].textStyle) {
      options.series[0].textStyle = {}
    }
    // 重新注入随机颜色函数
    options.series[0].textStyle.color = () => {
      const colors = ['#00d4ff', '#00ffc6', '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4']
      return colors[Math.floor(Math.random() * colors.length)]
    }
  }

  // 修复地图气泡大小函数无法序列化的问题
  if (props.config.props?.chartType === 'map' && options.series?.[0]?.type === 'effectScatter') {
    // 重新注入 symbolSize 函数: (val) => Math.max(10, val[2] / 10)
    const symbolSizeFunc = (val) => {
      if (!Array.isArray(val) || val.length < 3) return 10
      return Math.max(10, val[2] / 10)
    }
    options.series[0].symbolSize = symbolSizeFunc
  }

  return options
})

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

// API 数据刷新
function setupApiRefresh() {
  clearApiRefresh()
  const ds = props.config.dataSource
  if (ds?.type === 'api' && ds.apiUrl && ds.refreshInterval > 0) {
    refreshTimer = setInterval(() => {
      fetchApiData()
    }, ds.refreshInterval * 1000)
  }
}

async function fetchApiData() {
  const ds = props.config.dataSource
  if (!ds?.apiUrl) return
  try {
    let headers = {}
    try { headers = JSON.parse(ds.apiHeaders || '{}') } catch {}
    const resp = await fetch(ds.apiUrl, { method: ds.apiMethod || 'GET', headers })
    const data = await resp.json()
    // 通过 dataField 提取数据
    let result = data
    if (ds.dataField) {
      const fields = ds.dataField.split('.')
      for (const f of fields) {
        result = result?.[f]
      }
    }
    logger.info('API数据刷新成功', { url: ds.apiUrl })
  } catch (e) {
    logger.warn('API数据刷新失败', { url: ds.apiUrl, error: e.message })
  }
}

function clearApiRefresh() {
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
}

onMounted(() => {
  setupApiRefresh()
})

onUnmounted(() => {
  clearApiRefresh()
})

watch(() => props.config.dataSource, () => {
  setupApiRefresh()
}, { deep: true })
</script>

<style scoped>
.chart-widget {
  user-select: none;
  cursor: inherit;
}

.echarts-instance {
  width: 100% !important;
  height: 100% !important;
}
</style>
