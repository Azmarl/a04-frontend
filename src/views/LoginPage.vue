<template>
  <div class="login-page">
    <div class="login-container">
      <div class="header">
        <img src="@/assets/party-logo.png" alt="党建平台Logo" class="logo" />
        <h1>党建AI智能平台</h1>
      </div>

      <div class="login-form-wrapper">
        <h2>用户登录</h2>
        <a-form
          :model="loginForm"
          @finish="handleLogin"
          class="login-form"
        >
          <a-form-item
            name="username"
            :rules="[{ required: true, message: '请输入用户名!' }]"
          >
            <a-input v-model:value="loginForm.username" placeholder="用户名/手机号">
              <template #prefix><UserOutlined /></template>
            </a-input>
          </a-form-item>

          <a-form-item
            name="password"
            :rules="[{ required: true, message: '请输入密码!' }]"
          >
            <a-input-password v-model:value="loginForm.password" placeholder="密码">
              <template #prefix><LockOutlined /></template>
            </a-input-password>
          </a-form-item>

          <a-form-item class="form-actions">
            <a-button type="primary" html-type="submit" class="login-button">
              登录
            </a-button>
            <router-link to="/register" class="register-link">
              还没有账号？去注册
            </router-link>
          </a-form-item>
        </a-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue';
// 引入 Ant Design Vue 的 Form 类型，如果需要更严格的类型检查
// import type { FormProps } from 'ant-design-vue';

// 定义表单数据接口
interface LoginForm {
  username: string;
  password: string;
}

const router = useRouter();
const loginForm = ref<LoginForm>({
  username: '',
  password: '',
});

// handleLogin 函数的参数 values 也会根据 a-form 的 model 自动推断类型
const handleLogin = (values: LoginForm) => {
  setTimeout(() => {
    localStorage.setItem('userToken', 'your_mock_token'); // 模拟保存一个用户token
    router.push('/ManagerHomePage'); // 假设登录成功后跳转到仪表盘页面
  }, 1000);
};
</script>

<style scoped>
/* 样式与之前相同，这里省略 */
.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f0f2f5; /* 页面背景，浅灰色 */
  background-image: url('../assets/login-bg.png'); /* 可选：增加背景图 */
  background-size: cover;
  background-position: center;
}

.login-container {
  background-color: #fff;
  padding: 40px 60px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
  width: 400px; /* 登录框宽度 */
}

.header {
  margin-bottom: 30px;
}

.logo {
  width: 80px; /* 调整Logo大小 */
  height: 80px;
  margin-bottom: 15px;
}

.header h1 {
  font-size: 28px;
  color: #c00; /* 主红色 */
  margin-bottom: 0;
}

.login-form-wrapper h2 {
  font-size: 24px;
  color: #333;
  margin-bottom: 25px;
}

.login-form {
  text-align: left;
}

/* Ant Design Vue 默认样式会有一些边距，可以根据需要调整 */
.ant-form-item {
  margin-bottom: 20px;
}

.login-button {
  width: 100%;
  height: 45px;
  font-size: 18px;
  background-color: #c00; /* 主红色 */
  border-color: #c00;
  transition: background-color 0.3s ease;
}

.login-button:hover,
.login-button:focus {
  background-color: #a00; /* 鼠标悬停时的深红色 */
  border-color: #a00;
}

.register-link {
  display: block;
  margin-top: 20px;
  color: #e6a23c; /* 辅助黄色 */
  text-decoration: none;
  font-size: 14px;
}

.register-link:hover {
  text-decoration: underline;
}
</style>