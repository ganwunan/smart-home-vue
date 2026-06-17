import './assets/main.css'
import { createApp } from 'vue'
import App from './App.vue'

// 引用 element-plus axios vue-router
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElIcons from '@element-plus/icons-vue'
// 将自动设置 Day.js 的国际化设置为 'zh-cn'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'dayjs/locale/zh-cn'

// 在 src/router/index.js 定义路由，这里引入使用
import router from './router/index'

const myapp = createApp(App)

myapp.use(ElementPlus, { locale: zhCn })
Object.keys(ElIcons).forEach(key => {
  myapp.component(key, ElIcons[key])
})
myapp.use(router)
myapp.mount('#app')
