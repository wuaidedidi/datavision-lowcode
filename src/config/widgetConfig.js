import { WIDGET_TYPES } from '@/utils/constants'

/**
 * 获取组件默认配置
 */
export function getDefaultWidgetConfig(type, options = {}) {
  const configs = {
    [WIDGET_TYPES.TEXT]: () => ({
      type: WIDGET_TYPES.TEXT,
      label: '文本',
      locked: false,
      visible: true,
      props: {
        content: '双击编辑文本',
        fontSize: 18,
        fontWeight: 'normal',
        fontFamily: 'Microsoft YaHei',
        color: '#ffffff',
        textAlign: 'left',
        lineHeight: 1.5,
        letterSpacing: 0
      },
      style: {
        left: 100,
        top: 100,
        width: 200,
        height: 60,
        backgroundColor: 'transparent',
        borderWidth: 0,
        borderColor: '#ffffff',
        borderStyle: 'solid',
        borderRadius: 0,
        opacity: 1,
        rotate: 0,
        shadowX: 0,
        shadowY: 0,
        shadowBlur: 0,
        shadowColor: 'rgba(0,0,0,0.3)'
      },
      dataSource: {
        type: 'static', // static | api
        staticData: '双击编辑文本',
        apiUrl: '',
        apiMethod: 'GET',
        apiHeaders: '{}',
        refreshInterval: 0,
        dataField: ''
      }
    }),

    [WIDGET_TYPES.MARQUEE]: () => ({
      type: WIDGET_TYPES.MARQUEE,
      label: '跑马灯',
      locked: false,
      visible: true,
      props: {
        content: '这是一条跑马灯文字，支持自定义速度和方向',
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'Microsoft YaHei',
        color: '#00d4ff',
        speed: 60,
        direction: 'left',
        pauseOnHover: true
      },
      style: {
        left: 100,
        top: 100,
        width: 500,
        height: 50,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderWidth: 1,
        borderColor: 'rgba(0,212,255,0.3)',
        borderStyle: 'solid',
        borderRadius: 4,
        opacity: 1,
        rotate: 0,
        shadowX: 0,
        shadowY: 0,
        shadowBlur: 0,
        shadowColor: 'rgba(0,0,0,0.3)'
      },
      dataSource: {
        type: 'static',
        staticData: '这是一条跑马灯文字，支持自定义速度和方向',
        apiUrl: '',
        apiMethod: 'GET',
        apiHeaders: '{}',
        refreshInterval: 0,
        dataField: ''
      }
    }),

    [WIDGET_TYPES.CHART]: () => {
      const chartType = options.chartType || 'bar'
      return {
        type: WIDGET_TYPES.CHART,
        label: getChartLabel(chartType),
        locked: false,
        visible: true,
        props: {
          chartType
        },
        chartOption: getDefaultChartOption(chartType),
        style: {
          left: 100,
          top: 100,
          width: 500,
          height: 350,
          backgroundColor: 'rgba(0,0,0,0.2)',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.1)',
          borderStyle: 'solid',
          borderRadius: 8,
          opacity: 1,
          rotate: 0,
          shadowX: 0,
          shadowY: 4,
          shadowBlur: 12,
          shadowColor: 'rgba(0,0,0,0.3)'
        },
        dataSource: {
          type: 'static',
          staticData: JSON.stringify(getDefaultChartOption(chartType), null, 2),
          apiUrl: '',
          apiMethod: 'GET',
          apiHeaders: '{}',
          refreshInterval: 0,
          dataField: ''
        }
      }
    },

    [WIDGET_TYPES.CONTAINER]: () => ({
      type: WIDGET_TYPES.CONTAINER,
      label: '容器',
      locked: false,
      visible: true,
      props: {
        backgroundImage: '',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        overflow: 'hidden'
      },
      style: {
        left: 100,
        top: 100,
        width: 400,
        height: 300,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
        borderStyle: 'solid',
        borderRadius: 8,
        opacity: 1,
        rotate: 0,
        shadowX: 0,
        shadowY: 0,
        shadowBlur: 0,
        shadowColor: 'rgba(0,0,0,0.3)'
      },
      dataSource: {
        type: 'static',
        staticData: '{}',
        apiUrl: '',
        apiMethod: 'GET',
        apiHeaders: '{}',
        refreshInterval: 0,
        dataField: ''
      }
    }),

    [WIDGET_TYPES.IMAGE]: () => ({
      type: WIDGET_TYPES.IMAGE,
      label: '图片',
      locked: false,
      visible: true,
      props: {
        src: '',
        fit: 'contain',
        alt: '图片'
      },
      style: {
        left: 100,
        top: 100,
        width: 300,
        height: 200,
        backgroundColor: 'transparent',
        borderWidth: 0,
        borderColor: '#ffffff',
        borderStyle: 'solid',
        borderRadius: 0,
        opacity: 1,
        rotate: 0,
        shadowX: 0,
        shadowY: 0,
        shadowBlur: 0,
        shadowColor: 'rgba(0,0,0,0.3)'
      },
      dataSource: {
        type: 'static',
        staticData: '',
        apiUrl: '',
        apiMethod: 'GET',
        apiHeaders: '{}',
        refreshInterval: 0,
        dataField: ''
      }
    })
  }

  const factory = configs[type]
  if (!factory) {
    throw new Error(`未知的组件类型: ${type}`)
  }
  return factory()
}

function getChartLabel(chartType) {
  const labels = {
    line: '折线图', bar: '柱状图', pie: '饼图', scatter: '散点图',
    radar: '雷达图', gauge: '仪表盘', funnel: '漏斗图', heatmap: '热力图',
    candlestick: 'K线图', graph: '关系图', treemap: '矩形树图',
    sunburst: '旭日图', map: '地图', wordCloud: '词云'
  }
  return labels[chartType] || '图表'
}

/**
 * 获取图表默认 ECharts option
 */
export function getDefaultChartOption(chartType) {
  const colorPalette = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc']

  const options = {
    line: {
      title: { text: '折线图示例', textStyle: { color: '#ccc', fontSize: 14 } },
      tooltip: { trigger: 'axis' },
      legend: { data: ['销量', '利润'], textStyle: { color: '#ccc' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'], axisLabel: { color: '#999' }, axisLine: { lineStyle: { color: '#444' } } },
      yAxis: { type: 'value', axisLabel: { color: '#999' }, splitLine: { lineStyle: { color: '#333' } } },
      series: [
        { name: '销量', type: 'line', data: [120, 200, 150, 80, 70, 110], smooth: true, itemStyle: { color: '#5470c6' } },
        { name: '利润', type: 'line', data: [80, 120, 100, 60, 50, 90], smooth: true, itemStyle: { color: '#91cc75' } }
      ],
      color: colorPalette
    },

    bar: {
      title: { text: '柱状图示例', textStyle: { color: '#ccc', fontSize: 14 } },
      tooltip: { trigger: 'axis' },
      legend: { data: ['销量', '库存'], textStyle: { color: '#ccc' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: ['产品A', '产品B', '产品C', '产品D', '产品E'], axisLabel: { color: '#999' }, axisLine: { lineStyle: { color: '#444' } } },
      yAxis: { type: 'value', axisLabel: { color: '#999' }, splitLine: { lineStyle: { color: '#333' } } },
      series: [
        { name: '销量', type: 'bar', data: [320, 280, 400, 200, 350], barWidth: '35%', itemStyle: { color: '#5470c6', borderRadius: [4, 4, 0, 0] } },
        { name: '库存', type: 'bar', data: [120, 180, 150, 100, 200], barWidth: '35%', itemStyle: { color: '#91cc75', borderRadius: [4, 4, 0, 0] } }
      ],
      color: colorPalette
    },

    pie: {
      title: { text: '饼图示例', textStyle: { color: '#ccc', fontSize: 14 }, left: 'center' },
      tooltip: { trigger: 'item' },
      legend: { orient: 'vertical', left: 'left', textStyle: { color: '#ccc' } },
      series: [{
        name: '访问来源',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '55%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 6, borderColor: 'transparent', borderWidth: 2 },
        label: { show: true, color: '#ccc' },
        data: [
          { value: 1048, name: '搜索引擎' },
          { value: 735, name: '直接访问' },
          { value: 580, name: '邮件营销' },
          { value: 484, name: '联盟广告' },
          { value: 300, name: '视频广告' }
        ]
      }],
      color: colorPalette
    },

    scatter: {
      title: { text: '散点图示例', textStyle: { color: '#ccc', fontSize: 14 } },
      tooltip: { trigger: 'item' },
      grid: { left: '3%', right: '7%', bottom: '3%', containLabel: true },
      xAxis: { axisLabel: { color: '#999' }, splitLine: { lineStyle: { color: '#333' } } },
      yAxis: { axisLabel: { color: '#999' }, splitLine: { lineStyle: { color: '#333' } } },
      series: [{
        type: 'scatter',
        symbolSize: 12,
        data: [[10, 8.04], [8, 6.95], [13, 7.58], [9, 8.81], [11, 8.33], [14, 9.96], [6, 7.24], [4, 4.26], [12, 10.84]],
        itemStyle: { color: '#5470c6' }
      }],
      color: colorPalette
    },

    radar: {
      title: { text: '雷达图示例', textStyle: { color: '#ccc', fontSize: 14 } },
      tooltip: {},
      legend: { data: ['预算分配', '实际开销'], textStyle: { color: '#ccc' } },
      radar: {
        indicator: [
          { name: '销售', max: 6500 }, { name: '管理', max: 16000 },
          { name: '技术', max: 30000 }, { name: '客服', max: 38000 },
          { name: '研发', max: 52000 }, { name: '市场', max: 25000 }
        ],
        axisName: { color: '#999' },
        splitLine: { lineStyle: { color: '#444' } },
        splitArea: { areaStyle: { color: ['rgba(255,255,255,0.02)', 'rgba(255,255,255,0.05)'] } }
      },
      series: [{
        type: 'radar',
        data: [
          { value: [4200, 3000, 20000, 35000, 50000, 18000], name: '预算分配' },
          { value: [5000, 14000, 28000, 26000, 42000, 21000], name: '实际开销' }
        ]
      }],
      color: colorPalette
    },

    gauge: {
      title: { text: '仪表盘示例', textStyle: { color: '#ccc', fontSize: 14 }, left: 'center' },
      tooltip: { formatter: '{a} <br/>{b} : {c}%' },
      series: [{
        name: '业务指标',
        type: 'gauge',
        min: 0,
        max: 100,
        detail: { formatter: '{value}%', color: '#fff', fontSize: 20 },
        data: [{ value: 72, name: '完成率' }],
        axisLine: { lineStyle: { width: 15, color: [[0.3, '#ee6666'], [0.7, '#fac858'], [1, '#91cc75']] } },
        axisTick: { show: false },
        splitLine: { length: 12, lineStyle: { color: '#999' } },
        axisLabel: { color: '#999' },
        pointer: { width: 5 },
        title: { color: '#ccc' }
      }],
      color: colorPalette
    },

    funnel: {
      title: { text: '漏斗图示例', textStyle: { color: '#ccc', fontSize: 14 }, left: 'center' },
      tooltip: { trigger: 'item', formatter: '{a} <br/>{b} : {c}%' },
      series: [{
        name: '转化漏斗',
        type: 'funnel',
        left: '10%',
        top: 60,
        width: '80%',
        min: 0,
        max: 100,
        gap: 2,
        label: { show: true, position: 'inside', color: '#fff' },
        itemStyle: { borderColor: 'transparent', borderWidth: 1 },
        data: [
          { value: 100, name: '展示' },
          { value: 80, name: '点击' },
          { value: 60, name: '访问' },
          { value: 40, name: '咨询' },
          { value: 20, name: '成交' }
        ]
      }],
      color: colorPalette
    },

    heatmap: {
      title: { text: '热力图示例', textStyle: { color: '#ccc', fontSize: 14 } },
      tooltip: { position: 'top' },
      grid: { height: '60%', top: '15%' },
      xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'], axisLabel: { color: '#999' }, splitArea: { show: true } },
      yAxis: { type: 'category', data: ['上午', '下午', '晚上'], axisLabel: { color: '#999' }, splitArea: { show: true } },
      visualMap: { min: 0, max: 10, calculable: true, orient: 'horizontal', left: 'center', bottom: '5%', textStyle: { color: '#ccc' }, inRange: { color: ['#0d47a1', '#1976d2', '#42a5f5', '#90caf9', '#e3f2fd'] } },
      series: [{
        name: '热力',
        type: 'heatmap',
        data: [[0,0,5],[0,1,1],[0,2,0],[1,0,7],[1,1,3],[1,2,2],[2,0,8],[2,1,6],[2,2,4],[3,0,3],[3,1,2],[3,2,1],[4,0,9],[4,1,5],[4,2,3],[5,0,2],[5,1,8],[5,2,7],[6,0,1],[6,1,4],[6,2,6]],
        label: { show: true, color: '#fff' }
      }]
    },

    candlestick: {
      title: { text: 'K线图示例', textStyle: { color: '#ccc', fontSize: 14 } },
      tooltip: { trigger: 'axis' },
      grid: { left: '10%', right: '10%', bottom: '15%' },
      xAxis: { type: 'category', data: ['2024/1', '2024/2', '2024/3', '2024/4', '2024/5', '2024/6'], axisLabel: { color: '#999' } },
      yAxis: { axisLabel: { color: '#999' }, splitLine: { lineStyle: { color: '#333' } } },
      series: [{
        type: 'candlestick',
        data: [[20, 34, 10, 38], [40, 35, 30, 50], [31, 38, 33, 44], [38, 15, 5, 42], [20, 30, 18, 35], [28, 38, 25, 42]],
        itemStyle: { color: '#ee6666', color0: '#91cc75', borderColor: '#ee6666', borderColor0: '#91cc75' }
      }]
    },

    graph: {
      title: { text: '关系图示例', textStyle: { color: '#ccc', fontSize: 14 } },
      tooltip: {},
      series: [{
        type: 'graph',
        layout: 'force',
        roam: true,
        label: { show: true, color: '#fff' },
        force: { repulsion: 200 },
        data: [
          { name: '节点A', symbolSize: 50, itemStyle: { color: '#5470c6' } },
          { name: '节点B', symbolSize: 40, itemStyle: { color: '#91cc75' } },
          { name: '节点C', symbolSize: 35, itemStyle: { color: '#fac858' } },
          { name: '节点D', symbolSize: 30, itemStyle: { color: '#ee6666' } }
        ],
        links: [
          { source: '节点A', target: '节点B' },
          { source: '节点A', target: '节点C' },
          { source: '节点B', target: '节点D' }
        ],
        lineStyle: { color: '#999', width: 2 }
      }]
    },

    treemap: {
      title: { text: '矩形树图示例', textStyle: { color: '#ccc', fontSize: 14 } },
      tooltip: {},
      series: [{
        type: 'treemap',
        data: [
          { name: '技术部', value: 100, children: [{ name: '前端', value: 40 }, { name: '后端', value: 35 }, { name: '运维', value: 25 }] },
          { name: '产品部', value: 60, children: [{ name: '设计', value: 30 }, { name: '产品', value: 30 }] },
          { name: '市场部', value: 40 }
        ],
        label: { color: '#fff' }
      }],
      color: colorPalette
    },

    sunburst: {
      title: { text: '旭日图示例', textStyle: { color: '#ccc', fontSize: 14 }, left: 'center' },
      series: [{
        type: 'sunburst',
        data: [
          { name: '前端', children: [{ name: 'Vue', value: 8 }, { name: 'React', value: 6 }, { name: 'Angular', value: 4 }] },
          { name: '后端', children: [{ name: 'Java', value: 10 }, { name: 'Python', value: 7 }, { name: 'Go', value: 5 }] },
          { name: '数据库', children: [{ name: 'MySQL', value: 6 }, { name: 'Redis', value: 4 }] }
        ],
        radius: ['15%', '80%'],
        label: { color: '#fff', fontSize: 11 },
        itemStyle: { borderWidth: 1, borderColor: '#1a1a2e' }
      }],
      color: colorPalette
    },

    map: {
      title: { text: '城市分布图', textStyle: { color: '#ccc', fontSize: 14 }, left: 'center' },
      tooltip: { trigger: 'item', formatter: '{b}<br/>数值: {c}' },
      grid: { left: '3%', right: '3%', top: '15%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'value', min: 70, max: 135, name: '经度',
        axisLabel: { color: '#999' }, splitLine: { lineStyle: { color: '#333' } },
        axisLine: { lineStyle: { color: '#444' } }
      },
      yAxis: {
        type: 'value', min: 18, max: 55, name: '纬度',
        axisLabel: { color: '#999' }, splitLine: { lineStyle: { color: '#333' } },
        axisLine: { lineStyle: { color: '#444' } }
      },
      series: [
        {
          name: '城市',
          type: 'effectScatter',
          coordinateSystem: 'cartesian2d',
          symbolSize: (val) => Math.max(10, val[2] / 10),
          showEffectOn: 'render',
          rippleEffect: { brushType: 'stroke', scale: 3 },
          label: { show: true, formatter: '{b}', position: 'right', color: '#ccc', fontSize: 11 },
          itemStyle: { color: '#00d4ff', shadowBlur: 10, shadowColor: '#00d4ff' },
          data: [
            { name: '北京', value: [116.46, 39.92, 300] },
            { name: '上海', value: [121.48, 31.22, 280] },
            { name: '广州', value: [113.23, 23.16, 200] },
            { name: '深圳', value: [114.07, 22.62, 220] },
            { name: '成都', value: [104.06, 30.67, 150] },
            { name: '杭州', value: [120.19, 30.26, 170] },
            { name: '武汉', value: [114.31, 30.52, 130] },
            { name: '西安', value: [108.95, 34.27, 100] },
            { name: '重庆', value: [106.54, 29.59, 120] },
            { name: '南京', value: [118.78, 32.04, 140] }
          ]
        },
        {
          name: '背景点',
          type: 'scatter',
          coordinateSystem: 'cartesian2d',
          symbolSize: 6,
          itemStyle: { color: 'rgba(0, 212, 255, 0.15)' },
          silent: true,
          data: [
            [80, 28], [85, 35], [90, 42], [95, 30], [100, 38],
            [105, 25], [110, 45], [115, 32], [120, 50], [125, 22],
            [82, 40], [88, 48], [93, 20], [108, 35], [118, 28],
            [130, 38], [75, 32], [112, 42], [98, 48], [103, 22]
          ]
        }
      ]
    },

    wordCloud: {
      title: { text: '词云示例', textStyle: { color: '#ccc', fontSize: 14 }, left: 'center' },
      tooltip: { show: true, formatter: '{b}: {c}' },
      series: [{
        type: 'wordCloud',
        shape: 'circle',
        keepAspect: false,
        left: 'center',
        top: 'center',
        width: '85%',
        height: '85%',
        right: null,
        bottom: null,
        sizeRange: [14, 60],
        rotationRange: [-45, 45],
        rotationStep: 15,
        gridSize: 8,
        drawOutOfBound: false,
        layoutAnimation: true,
        textStyle: {
          fontFamily: 'Microsoft YaHei',
          fontWeight: 'bold',
          color: () => {
            const colors = ['#00d4ff', '#00ffc6', '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4']
            return colors[Math.floor(Math.random() * colors.length)]
          }
        },
        emphasis: {
          focus: 'self',
          textStyle: { textShadowBlur: 10, textShadowColor: '#00d4ff' }
        },
        data: [
          { name: 'Vue', value: 10000 },
          { name: 'React', value: 8500 },
          { name: 'TypeScript', value: 7800 },
          { name: 'JavaScript', value: 12000 },
          { name: 'Node.js', value: 6500 },
          { name: 'Python', value: 9000 },
          { name: 'Docker', value: 5200 },
          { name: 'Kubernetes', value: 4800 },
          { name: 'ECharts', value: 6000 },
          { name: 'Webpack', value: 4000 },
          { name: 'Vite', value: 5500 },
          { name: 'Nginx', value: 3800 },
          { name: 'Redis', value: 4200 },
          { name: 'MySQL', value: 5000 },
          { name: 'MongoDB', value: 3500 },
          { name: 'Go', value: 4500 },
          { name: 'Rust', value: 3200 },
          { name: 'WebSocket', value: 2800 },
          { name: 'GraphQL', value: 3000 },
          { name: 'CSS', value: 7000 },
          { name: 'HTML', value: 6800 },
          { name: 'Git', value: 5800 },
          { name: 'Linux', value: 4600 },
          { name: 'ElasticSearch', value: 2500 },
          { name: 'Spark', value: 2200 }
        ]
      }]
    }
  }

  return options[chartType] || options.bar
}
