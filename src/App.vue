<!-- App.vue -->
<template>
  <div id="app">
    <router-view></router-view>

  </div>
</template>

<script setup lang="ts">
// 在 App.vue 中通常不需要太多的逻辑，
// 它主要负责设置应用的整体结构和路由视图。
// 如果需要全局状态或初始化逻辑，可以在这里添加。

// 例如，如果你想检查用户登录状态并决定显示哪个布局，
// 你可能会用到 Pinia 或 Vuex 来获取登录状态。
// import { useAuthStore } from './stores/auth';
// const authStore = useAuthStore();
// const isLoggedIn = computed(() => authStore.isLoggedIn);

</script>

<style>
/* 全局样式，不加 scoped */
html, body, #app {
  margin: 0;
  padding: 0;
  height: 100%; /* 确保应用占据整个视口高度 */
  width: 100%;
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50; /* 默认字体颜色 */
}

/* 确保所有元素都使用盒模型 */
*, *::before, *::after {
  box-sizing: border-box;
}
</style>
