// src/main.ts
import { createApp } from 'vue';
import App from './App.vue';
import router from './router';

// Ant Design Vue
import Antd from 'ant-design-vue';
import 'ant-design-vue/dist/reset.css'; // 或 'ant-design-vue/dist/antd.css'
import './assets/index.css'; // 自定义样式

// // 如果使用 Element Plus
// import ElementPlus from 'element-plus';
// import 'element-plus/dist/index.css';


const app = createApp(App);

app.use(router);
app.use(Antd); // 或 app.use(ElementPlus);

app.mount('#app');