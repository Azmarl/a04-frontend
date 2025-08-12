<template>
  <div class="register-page">
    <div class="register-container">
      <div class="header">
        <img src="@/assets/party-logo.png" alt="党建平台Logo" class="logo" />
        <h1>党建AI智能平台</h1>
      </div>

      <div class="register-form-wrapper">
        <h2>用户注册</h2>
        <a-form
          :model="registerForm"
          @finish="handleRegister"
          class="register-form"
        >
          <a-form-item
            name="username"
            :rules="[{ required: true, message: '请输入用户名!' }]"
          >
            <a-input v-model:value="registerForm.username" placeholder="用户名">
              <template #prefix><UserOutlined /></template>
            </a-input>
          </a-form-item>

          <a-form-item
            name="phone"
            :rules="[{ required: true, message: '请输入手机号!' }, { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号!' }]"
          >
            <a-input v-model:value="registerForm.phone" placeholder="手机号">
              <template #prefix><MobileOutlined /></template>
            </a-input>
          </a-form-item>

          <a-form-item
            name="password"
            :rules="[{ required: true, message: '请输入密码!' }, { min: 6, message: '密码至少6位!' }]"
          >
            <a-input-password v-model:value="registerForm.password" placeholder="设置密码">
              <template #prefix><LockOutlined /></template>
            </a-input-password>
          </a-form-item>

          <a-form-item
            name="confirmPassword"
            :rules="[{ required: true, message: '请确认密码!' }, { validator: validateConfirmPassword, trigger: 'blur' }]"
          >
            <a-input-password v-model:value="registerForm.confirmPassword" placeholder="确认密码">
              <template #prefix><LockOutlined /></template>
            </a-input-password>
          </a-form-item>

          <a-form-item class="form-actions">
            <a-button type="primary" html-type="submit" class="register-button">
              注册
            </a-button>
            <router-link to="/login" class="login-link">
              已有账号？去登录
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
import { UserOutlined, LockOutlined, MobileOutlined } from '@ant-design/icons-vue';
// 引入 Ant Design Vue 的 Rule 类型，用于表单校验器的类型定义
import type { Rule } from 'ant-design-vue/lib/form';

// 定义注册表单数据接口
interface RegisterForm {
  username: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

const router = useRouter();
const registerForm = ref<RegisterForm>({
  username: '',
  phone: '',
  password: '',
  confirmPassword: '',
});

// 密码确认校验规则
// rule: Rule 类型，value: any (通常是 string), callback: (error?: string) => void
const validateConfirmPassword = async (_rule: Rule, value: string) => {
  if (value === '') {
    return Promise.reject('请再次输入密码');
  }
  if (value !== registerForm.value.password) {
    return Promise.reject('两次输入的密码不一致!');
  }
  return Promise.resolve();
};

const handleRegister = (values: RegisterForm) => {
  console.log('注册表单提交:', values);
  // 这里添加实际的注册逻辑
  setTimeout(() => {
    alert('注册成功！请登录。');
    router.push('/login'); // 注册成功后跳转到登录页面
  }, 1000);
};
</script>

<style scoped>
/* 样式与之前相同，这里省略 */
.register-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f0f2f5;
  background-image: url('../assets/login-bg.png'); /* 可选：增加背景图 */
  background-size: cover;
  background-position: center;
}

.register-container {
  background-color: #fff;
  padding: 40px 60px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
  width: 400px; /* 注册框宽度 */
}

.header {
  margin-bottom: 30px;
}

.logo {
  width: 80px;
  height: 80px;
  margin-bottom: 15px;
}

.header h1 {
  font-size: 28px;
  color: #c00; /* 主红色 */
  margin-bottom: 0;
}

.register-form-wrapper h2 {
  font-size: 24px;
  color: #333;
  margin-bottom: 25px;
}

.register-form {
  text-align: left;
}

.register-button {
  width: 100%;
  height: 45px;
  font-size: 18px;
  background-color: #c00; /* 主红色 */
  border-color: #c00;
  transition: background-color 0.3s ease;
}

.register-button:hover,
.register-button:focus {
  background-color: #a00; /* 鼠标悬停时的深红色 */
  border-color: #a00;
}

.login-link {
  display: block;
  margin-top: 20px;
  color: #e6a23c; /* 辅助黄色 */
  text-decoration: none;
  font-size: 14px;
}

.login-link:hover {
  text-decoration: underline;
}
</style>