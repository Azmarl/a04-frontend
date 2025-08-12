<!-- ManagerHomePage.vue -->
<template>
  <div class="manager-home-page">
    <!-- 顶部 Header (保持简洁，不包含在左右分栏内) -->
    <a-layout-header class="header">
      <div class="logo">
        <img src="../assets/party-logo-small.png" alt="党徽" class="logo-img" />
        <span class="title">党建AI智能平台</span>
      </div>
      <div class="user-info">
        <a-dropdown>
          <a class="ant-dropdown-link" @click.prevent>
            <a-avatar style="background-color: #fde3cf; color: #f56a00">管</a-avatar>
            <span class="username">管理员</span>
            <DownOutlined />
          </a>
          <template #overlay>
            <a-menu>
              <a-menu-item key="1">
                <a @click="goToSettings">个人设置</a>
              </a-menu-item>
              <a-menu-item key="2">
                <a @click="handleLogout">退出登录</a>
              -</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </a-layout-header>

    <a-layout class="content-layout">
      <!-- 左侧任务管理区 -->
      <a-layout-content class="left-panel">
        <div class="panel-title">任务管理</div>
        <div class="task-management-area">
          <!-- 任务发布组件 -->
          <TaskIssuanceSection @task-issued="refreshTasks" />

          <a-divider />

          <!-- 任务审批组件 -->
          <TaskApprovalSection @task-approved-rejected="refreshTasks" />

          <a-divider />

          <!-- 任务追踪组件 -->
          <TaskTrackingSection />
        </div>
      </a-layout-content>

      <!-- 右侧数据分析区 -->
      <a-layout-content class="right-panel">
        <DataAnalysisSection />
      </a-layout-content>
    </a-layout>

    <!-- 右下角浮动 AI 对话按钮 -->
    <a-tooltip title="前往AI智能对话">
      <a-button type="primary" shape="circle" size="large" class="ai-chat-fab" @click="goToAIChatPage">
        <RobotOutlined class="fab-icon" />
      </a-button>
    </a-tooltip>

    <!-- 任务详情弹窗 (全局共享) -->
    <a-modal
      v-model:open="isGlobalDetailModalVisible"
      :title="currentGlobalTaskDetail.name ? `任务详情：${currentGlobalTaskDetail.name}` : '任务详情'"
      :footer="null"
      width="600px"
      wrapClassName="task-detail-modal"
      centered
    >
      <div v-if="currentGlobalTaskDetail.id">
        <p><strong>任务ID:</strong> {{ currentGlobalTaskDetail.id }}</p>
        <p><strong>任务类型:</strong> {{ currentGlobalTaskDetail.type }}</p>
        <p><strong>申请人:</strong> {{ currentGlobalTaskDetail.applicant }}</p>
        <p><strong>申请时间:</strong> {{ currentGlobalTaskDetail.applyDate }}</p>
        <p><strong>任务描述:</strong> {{ currentGlobalTaskDetail.description }}</p>
        <p><strong>相关附件:</strong>
          <a v-if="currentGlobalTaskDetail.attachment" :href="currentGlobalTaskDetail.attachment" target="_blank">
            查看附件
          </a>
          <span v-else>无</span>
        </p>
        <a-divider />
        <div class="modal-actions">
          <a-button type="primary" class="approve-button-modal" @click="handleGlobalApprove(currentGlobalTaskDetail.id); isGlobalDetailModalVisible = false;">
            批准
          </a-button>
          <a-button type="danger" class="reject-button-modal" @click="handleGlobalReject(currentGlobalTaskDetail.id); isGlobalDetailModalVisible = false;">
            不批准
          </a-button>
        </div>
      </div>
      <a-empty v-else description="无法加载任务详情。"/>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, provide } from 'vue';
import { useRouter } from 'vue-router';
import {
  RobotOutlined,
  DownOutlined,
} from '@ant-design/icons-vue';
import { Modal } from 'ant-design-vue'; // 引入 Modal 组件

// 导入子组件
import TaskIssuanceSection from '../components/TaskIssuanceSection.vue';
import TaskApprovalSection from '../components/TaskApprovalSection.vue';
import TaskTrackingSection from '../components/TaskTrackingSection.vue';
import DataAnalysisSection from '../components/DataAnalysisSection.vue';

// 定义任务接口
interface Task {
  id: string;
  name: string;
  type: string;
  applicant: string;
  applyDate: string;
  status: 'pending' | 'approved' | 'rejected';
  description?: string;
  attachment?: string;
}

const router = useRouter();

// 全局任务详情弹窗状态
const isGlobalDetailModalVisible = ref<boolean>(false);
const currentGlobalTaskDetail = ref<Partial<Task>>({});

// 提供给子组件的方法，用于显示任务详情
const showGlobalTaskDetail = (task: Task) => {
  currentGlobalTaskDetail.value = task;
  isGlobalDetailModalVisible.value = true;
};
provide('showGlobalTaskDetail', showGlobalTaskDetail);

// 提供给子组件的方法，用于处理全局审批/拒绝（这里只是模拟，实际应由 TaskApprovalSection 处理）
const handleGlobalApprove = (id: string) => {
  Modal.confirm({
    title: '确认批准此任务吗？',
    content: '批准后任务状态将更新为已批准。',
    okText: '确认',
    cancelText: '取消',
    onOk() {
      console.log(`全局批准任务: ${id}`);
      // 这里应该触发 TaskApprovalSection 内部的审批逻辑
      // 可以在 TaskApprovalSection 中暴露一个方法，或者使用 Pinia/Vuex 进行状态管理
      alert(`任务 ${id} 已批准！`);
    },
  });
};
provide('handleGlobalApprove', handleGlobalApprove);

const handleGlobalReject = (id: string) => {
  Modal.confirm({
    title: '确认不批准此任务吗？',
    content: '不批准后任务状态将更新为已拒绝。',
    okText: '确认',
    cancelText: '取消',
    onOk() {
      console.log(`全局不批准任务: ${id}`);
      // 这里应该触发 TaskApprovalSection 内部的拒绝逻辑
      alert(`任务 ${id} 已拒绝！`);
    },
  });
};
provide('handleGlobalReject', handleGlobalReject);

// 刷新任务列表（当任务发布或审批状态改变时）
const refreshTasks = () => {
  console.log('刷新任务列表...');
  // 实际项目中，这里会触发 TaskApprovalSection 和 TaskTrackingSection 重新加载数据
};

// 退出登录
const handleLogout = () => {
  alert('退出登录');
  // 实际项目中应清除用户认证信息，并跳转到登录页
  // localStorage.removeItem('userToken');
  router.push('/login');
};

// 跳转到个人设置
const goToSettings = () => {
  alert('跳转到个人设置页面');
  // router.push('/settings'); // 实际项目中应有设置页面路由
};

// 跳转到 AI 对话页面
const goToAIChatPage = () => {
  router.push('/ai-page'); // 假设 AI 对话页面路由是 /ai-page
};
</script>

<style scoped>
.manager-home-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f0f2f5; /* 整体页面背景 */
}

/* 顶部 Header 样式 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #c00; /* 主红色 */
  padding: 0 24px;
  height: 64px;
  line-height: 64px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 10;
}

.logo {
  display: flex;
  align-items: center;
}

.logo-img {
  height: 40px;
  margin-right: 12px;
}

.logo .title {
  color: #fff;
  font-size: 24px;
  font-weight: bold;
  letter-spacing: 1px;
}

.user-info .username {
  color: #fff;
  margin-left: 8px;
  margin-right: 8px;
}

.ant-dropdown-link {
  color: #fff;
}

/* 左右分栏内容区域 */
.content-layout {
  display: flex;
  flex-direction: row;
  padding: 24px; /* 整体内边距 */
  gap: 24px; /* 左右分栏之间的间距 */
  flex-wrap: nowrap;
}

.left-panel, .right-panel {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  padding: 24px;
  overflow-y: auto; /* 允许内部滚动 */
}

.left-panel {
  flex-direction: column;
}


.panel-title {
  font-size: 26px;
  font-weight: bold;
  color: #c00; /* 主红色 */
  margin-bottom: 20px;
  text-align: center;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.task-management-area {
  flex: 1; /* 任务管理区域占据剩余空间 */
  display: flex;
  flex-direction: column;
  gap: 20px; /* 各个任务组件之间的间距 */
}

/* AI 对话浮动按钮 */
.ai-chat-fab {
  position: fixed;
  right: 40px;
  bottom: 40px;
  width: 60px; /* 更大的圆形按钮 */
  height: 60px;
  background-color: #e6a23c; /* 辅助黄色 */
  border-color: #e6a23c;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 100; /* 确保在最上层 */
  display: flex;
  justify-content: center;
  align-items: center;
}

.ai-chat-fab:hover, .ai-chat-fab:focus {
  background-color: #d49533; /* 鼠标悬停时的深黄色 */
  border-color: #d49533;
}

.fab-icon {
  font-size: 30px; /* 图标大小 */
  color: #fff;
}

/* 全局任务详情弹窗样式 */
.task-detail-modal .ant-modal-header {
  background-color: #c00;
  color: #fff;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
}

.task-detail-modal .ant-modal-title {
  color: #fff;
}

.task-detail-modal .ant-modal-close-x {
  color: #fff;
}

.task-detail-modal .ant-modal-body {
  padding: 30px;
}

.task-detail-modal p {
  margin-bottom: 10px;
  color: #333;
}

.task-detail-modal strong {
  color: #c00;
  margin-right: 5px;
}

.modal-actions {
  text-align: right;
  margin-top: 20px;
}

.approve-button-modal, .reject-button-modal {
  width: auto;
  padding: 0 20px;
}
.approve-button-modal {
  background-color: #c00;
  border-color: #c00;
  margin-right: 10px;
}
.approve-button-modal:hover, .approve-button-modal:focus {
  background-color: #a00;
  border-color: #a00;
}
.reject-button-modal {
  background-color: #e6a23c;
  border-color: #e6a23c;
}
.reject-button-modal:hover, .reject-button-modal:focus {
  background-color: #d49533;
  border-color: #d49533;
}
</style>
