/**
 * 常量定义
 */

// 画布默认配置
export const CANVAS_CONFIG = {
  width: 1920,
  height: 1080,
  backgroundColor: '#0d1b2a',
  gridSize: 20,
  showGrid: true
}

// 组件类型
export const WIDGET_TYPES = {
  TEXT: 'text',
  MARQUEE: 'marquee',
  CHART: 'chart',
  CONTAINER: 'container',
  IMAGE: 'image'
}

// ECharts 图表类型
export const CHART_TYPES = [
  { value: 'line', label: '折线图', icon: 'TrendCharts' },
  { value: 'bar', label: '柱状图', icon: 'Histogram' },
  { value: 'pie', label: '饼图', icon: 'PieChart' },
  { value: 'scatter', label: '散点图', icon: 'DataAnalysis' },
  { value: 'radar', label: '雷达图', icon: 'Aim' },
  { value: 'gauge', label: '仪表盘', icon: 'Odometer' },
  { value: 'funnel', label: '漏斗图', icon: 'Filter' },
  { value: 'heatmap', label: '热力图', icon: 'Grid' },
  { value: 'candlestick', label: 'K线图', icon: 'DataLine' },
  { value: 'graph', label: '关系图', icon: 'Share' },
  { value: 'treemap', label: '矩形树图', icon: 'Menu' },
  { value: 'sunburst', label: '旭日图', icon: 'Sunny' },
  { value: 'map', label: '地图', icon: 'MapLocation' },
  { value: 'wordCloud', label: '词云', icon: 'ChatDotSquare' }
]

// 组件面板分类
export const COMPONENT_CATEGORIES = [
  {
    name: '基础组件',
    icon: 'Files',
    items: [
      { type: WIDGET_TYPES.TEXT, label: '文本', icon: 'Document' },
      { type: WIDGET_TYPES.MARQUEE, label: '跑马灯', icon: 'Right' },
      { type: WIDGET_TYPES.IMAGE, label: '图片', icon: 'Picture' }
    ]
  },
  {
    name: '图表组件',
    icon: 'TrendCharts',
    items: CHART_TYPES.map(c => ({
      type: WIDGET_TYPES.CHART,
      chartType: c.value,
      label: c.label,
      icon: c.icon
    }))
  },
  {
    name: '容器组件',
    icon: 'Box',
    items: [
      { type: WIDGET_TYPES.CONTAINER, label: '容器', icon: 'Grid' }
    ]
  }
]

// 默认消息去重时间（毫秒）
export const MESSAGE_DEDUP_TIME = 2000
