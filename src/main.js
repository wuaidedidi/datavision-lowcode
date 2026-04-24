import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import App from './App.vue'
import router from './router'
import './assets/styles/global.css'
import logger from './utils/logger'

const app = createApp(App)

// Register all Element Plus icons
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(createPinia())
app.use(router)
app.use(ElementPlus, { locale: zhCn })

// Global error handler
app.config.errorHandler = (err, vm, info) => {
  console.error('全局错误:', err)
  logger.error('全局错误', { error: err, info })
  ElMessage.error({ message: '操作异常，请稍后重试', grouping: true })
}

app.mount('#app')

logger.info('DataVision 低代码可视化平台已启动')
