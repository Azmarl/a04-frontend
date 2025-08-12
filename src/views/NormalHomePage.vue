<template>
  <div class="normal-home-page">
    <!-- 顶部 Header -->
    <a-layout-header class="header">
      <div class="logo">
        <img src="../assets/party-logo-small.png" alt="党徽" class="logo-img" />
        <span class="title">党建AI智能平台</span>
      </div>
      <div class="user-info">
        <a-dropdown>
          <a class="ant-dropdown-link" @click.prevent>
            <a-avatar style="background-color: #55acee; color: #fff">员</a-avatar>
            <span class="username">普通党员</span>
            <DownOutlined />
          </a>
          <template #overlay>
            <a-menu>
              <a-menu-item key="1">
                <a @click="goToSettings">个人设置</a>
              </a-menu-item>
              <a-menu-item key="2">
                <a @click="handleLogout">退出登录</a>
              </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </a-layout-header>

    <a-layout class="content-layout">
      <!-- 左侧待办管理区 -->
      <a-layout-content class="left-panel">
        <div class="panel-title">待办管理</div>
        <div class="todo-management-area">
          <!-- 搜索栏 -->
          <a-input-search
            v-model:value="taskSearchKeyword"
            placeholder="输入关键词搜索任务..."
            enter-button="搜索"
            @search="searchTasks"
            class="search-bar"
          />

          <!-- 任务列表 -->
          <a-list
            item-layout="horizontal"
            :data-source="sortedAndFilteredTasks"
            class="task-list"
          >
            <template #renderItem="{ item }">
              <a-list-item class="task-list-item">
                <a-list-item-meta>
                  <template #title>
                    <div class="task-title">
                      <span>{{ item.title }}</span>
                      <a-tag :color="getTaskStatusColor(item.status)" class="task-status-tag">{{ getTaskStatusText(item.status) }}</a-tag>
                    </div>
                  </template>
                  <template #description>
                    <div class="task-description">
                      <span>截止时间: {{ item.deadline }}</span>
                      <span v-if="item.isMaterialRequired" class="material-required-tag">需上传佐证材料</span>
                    </div>
                  </template>
                </a-list-item-meta>
                <div class="task-actions">
                  <a-tooltip title="上传佐证材料">
                    <a-button type="default" shape="circle" @click="showUploadModal(item)">
                      <template #icon><PlusOutlined /></template>
                    </a-button>
                  </a-tooltip>
                  <a-tooltip title="提交任务">
                    <a-button type="primary" class="submit-button" @click="submitTask(item)">
                      提交
                    </a-button>
                  </a-tooltip>
                </div>
              </a-list-item>
            </template>
            <template #footer>
              <div v-if="sortedAndFilteredTasks.length === 0" class="empty-list-footer">
                暂无待办任务。
              </div>
            </template>
          </a-list>
        </div>
      </a-layout-content>

      <!-- 右侧知识检索区 -->
      <a-layout-content class="right-panel">
        <div class="panel-title">知识检索</div>
        <div class="knowledge-retrieval-area">
          <!-- 搜索栏 -->
          <a-input-search
            v-model:value="knowledgeSearchKeyword"
            placeholder="输入关键词搜索知识..."
            enter-button="搜索"
            @search="searchKnowledge"
            class="search-bar"
          />

          <!-- 搜索结果列表 -->
          <div v-if="knowledgeSearchResults.length > 0" class="search-results-list">
            <div v-for="result in knowledgeSearchResults" :key="result.id" class="result-item">
              <div class="result-header">
                <span class="file-name"><FileTextOutlined /> {{ result.fileName }}</span>
                <a :href="result.downloadLink" download @click="downloadFile(result.id)" class="download-link">
                  <DownloadOutlined /> 下载
                </a>
              </div>
              <p class="summary">{{ result.summary }}</p>
            </div>
          </div>
          <div v-else class="empty-knowledge-list">
            <a-empty description="请输入关键词进行知识检索"/>
          </div>
        </div>
      </a-layout-content>
    </a-layout>

    <!-- 右下角浮动 AI 对话按钮 -->
    <a-tooltip title="前往AI智能对话">
      <a-button type="primary" shape="circle" size="large" class="ai-chat-fab" @click="goToAIChatPage">
        <RobotOutlined class="fab-icon" />
      </a-button>
    </a-tooltip>

    <!-- 上传佐证材料弹窗 -->
    <a-modal
      v-model:open="isUploadModalVisible"
      title="上传佐证材料"
      @ok="handleUploadOk"
      @cancel="isUploadModalVisible = false"
      :confirm-loading="uploading"
      centered
    >
      <p v-if="currentTaskToUpload">任务名称: {{ currentTaskToUpload.title }}</p>
      <a-upload-dragger
        name="file"
        :multiple="false"
        :action="uploadUrl"
        @change="handleUploadChange"
        @drop="handleDrop"
      >
        <p class="ant-upload-drag-icon">
          <inbox-outlined></inbox-outlined>
        </p>
        <p class="ant-upload-text">点击或拖拽文件到此区域上传</p>
        <p class="ant-upload-hint">支持单个文件上传。</p>
      </a-upload-dragger>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  RobotOutlined,
  DownOutlined,
  PlusOutlined,
  FileTextOutlined,
  DownloadOutlined,
  InboxOutlined,
} from '@ant-design/icons-vue';
import { message, Modal } from 'ant-design-vue';
import type { UploadChangeParam } from 'ant-design-vue/es/upload';

// 定义任务接口
interface Task {
  id: string;
  title: string;
  deadline: string;
  status: 'pending' | 'completed' | 'overdue';
  isMaterialRequired: boolean;
  materialUploaded: boolean;
}

// 定义知识检索结果接口
interface KnowledgeResult {
  id: string;
  fileName: string;
  summary: string;
  downloadLink: string;
}

const router = useRouter();

// === 待办管理 ===
const taskSearchKeyword = ref<string>('');
const isUploadModalVisible = ref<boolean>(false);
const currentTaskToUpload = ref<Task | null>(null);
const uploadedFile = ref<any>(null); // 用于存储上传的文件信息
const uploading = ref<boolean>(false);
const uploadUrl = ref<string>('/api/upload'); // 替换为实际的上传接口地址

// 模拟待办任务数据
const todoTasks = ref<Task[]>([
  { id: '1', title: '学习党章第一章', deadline: '2024-07-30', status: 'pending', isMaterialRequired: true, materialUploaded: false },
  { id: '2', title: '完成每月理论学习', deadline: '2024-08-05', status: 'pending', isMaterialRequired: false, materialUploaded: false },
  { id: '3', title: '撰写思想汇报', deadline: '2024-08-15', status: 'pending', isMaterialRequired: true, materialUploaded: false },
  { id: '4', title: '参加党小组会议', deadline: '2024-07-25', status: 'overdue', isMaterialRequired: true, materialUploaded: false },
  { id: '5', title: '观看党史教育视频', deadline: '2024-09-01', status: 'pending', isMaterialRequired: false, materialUploaded: false },
]);

// 计算属性：根据关键词过滤并按截止时间排序
const sortedAndFilteredTasks = computed(() => {
  const filteredTasks = todoTasks.value.filter(task =>
    task.title.includes(taskSearchKeyword.value)
  );
  return filteredTasks.sort((a, b) => {
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });
});

const searchTasks = () => {
  console.log(`搜索待办任务: ${taskSearchKeyword.value}`);
  // 实际项目中，这里会触发对后端的 API 调用
};

const showUploadModal = (task: Task) => {
  currentTaskToUpload.value = task;
  isUploadModalVisible.value = true;
};

const handleUploadChange = (info: UploadChangeParam) => {
  const { status } = info.file;
  if (status !== 'uploading') {
    console.log(info.file, info.fileList);
  }
  if (status === 'done') {
    message.success(`${info.file.name} 文件上传成功。`);
    uploadedFile.value = info.file;
  } else if (status === 'error') {
    message.error(`${info.file.name} 文件上传失败。`);
  }
};

const handleDrop = (e: DragEvent) => {
  console.log('文件拖拽', e);
};

const handleUploadOk = () => {
  if (uploadedFile.value && currentTaskToUpload.value) {
    uploading.value = true;
    setTimeout(() => { // 模拟上传过程
      message.success('佐证材料上传成功！');
      const taskIndex = todoTasks.value.findIndex(t => t.id === currentTaskToUpload.value!.id);
      if (taskIndex !== -1) {
        todoTasks.value[taskIndex].materialUploaded = true;
      }
      isUploadModalVisible.value = false;
      uploading.value = false;
      uploadedFile.value = null;
      currentTaskToUpload.value = null;
    }, 1500);
  } else {
    message.warning('请先上传文件！');
  }
};

// 修复：取消方法中不进行任何操作，直接由模板的 @cancel="isUploadModalVisible = false" 来处理
// const handleUploadCancel = () => {
//   isUploadModalVisible.value = false;
//   currentTaskToUpload.value = null;
//   uploadedFile.value = null;
// };

const submitTask = (task: Task) => {
  if (task.isMaterialRequired && !task.materialUploaded) {
    Modal.error({
      title: '提交失败',
      content: '此任务要求强制上传佐证材料，请先上传后再提交。',
      okText: '好的',
    });
    return;
  }

  Modal.confirm({
    title: `确认提交任务 "${task.title}" 吗？`,
    content: '提交后，任务状态将更新为已完成。',
    okText: '确认提交',
    cancelText: '取消',
    onOk() {
      // 模拟提交过程
      const taskIndex = todoTasks.value.findIndex(t => t.id === task.id);
      if (taskIndex !== -1) {
        todoTasks.value[taskIndex].status = 'completed';
        message.success(`任务 "${task.title}" 提交成功！`);
      }
    },
  });
};

const getTaskStatusColor = (status: 'pending' | 'completed' | 'overdue'): string => {
  switch (status) {
    case 'pending': return 'blue';
    case 'completed': return 'green';
    case 'overdue': return 'red';
    default: return 'default';
  }
};

const getTaskStatusText = (status: 'pending' | 'completed' | 'overdue'): string => {
  switch (status) {
    case 'pending': return '待办';
    case 'completed': return '已完成';
    case 'overdue': return '已逾期';
    default: return '未知';
  }
};

// === 知识检索 ===
const knowledgeSearchKeyword = ref<string>('');
const knowledgeSearchResults = ref<KnowledgeResult[]>([]);

const searchKnowledge = async () => {
  console.log(`Searching knowledge base for: ${knowledgeSearchKeyword.value}`);
  // Mock API call
  try {
    const results = await mockKnowledgeSearch(knowledgeSearchKeyword.value);
    knowledgeSearchResults.value = results;
    if (results.length === 0) {
      message.info('No relevant knowledge found.');
    }
  } catch (error) {
    message.error('Knowledge retrieval failed, please try again later.');
    console.error('Knowledge retrieval API call failed:', error);
  }
};

const mockKnowledgeSearch = (keyword: string): Promise<KnowledgeResult[]> => {
  return new Promise(resolve => {
    setTimeout(() => {
      const allResults = [
        { id: 'doc1', fileName: 'Party Constitution Study Materials.pdf', summary: 'Summary: This document explains each chapter of the Party Constitution in detail, including the party\'s nature, guiding ideology, and member obligations...', downloadLink: '#download-link-1' },
        { id: 'doc2', fileName: 'Three Meetings and One Lesson System Document.doc', summary: 'Summary: This document details the background, implementation, and precautions for the "Three Meetings and One Lesson" system...', downloadLink: '#download-link-2' },
        { id: 'doc3', fileName: 'Rural Revitalization Strategic Plan.pdf', summary: 'Summary: The latest rural revitalization strategic plan from the central government, including consolidating poverty alleviation achievements and developing rural industries...', downloadLink: '#download-link-3' },
      ];
      const filteredResults = allResults.filter(result =>
        result.fileName.includes(keyword) || result.summary.includes(keyword)
      );
      resolve(filteredResults);
    }, 1000);
  });
};

const downloadFile = (fileId: string) => {
  console.log(`Downloading file: ${fileId}`);
  // Actual file download logic would be triggered here
  message.success('File download started, please wait...');
};

// === 顶部导航和浮动按钮 ===
const handleLogout = () => {
  Modal.confirm({
    title: 'Are you sure you want to log out?',
    okText: 'Confirm',
    cancelText: 'Cancel',
    onOk() {
      message.success('Logged out successfully');
      router.push('/login');
    },
  });
};

const goToSettings = () => {
  router.push('/settings'); // Assuming the settings page route is /settings
};

const goToAIChatPage = () => {
  router.push('/ai-page'); // Assuming the AI chat page route is /ai-page
};
</script>

<style scoped>
.normal-home-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f0f2f5;
}

/* 顶部 Header 样式 - 与 ManagerHomePage 保持一致 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #c00;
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
  flex: 1;
  padding: 24px;
  gap: 24px;
}

.left-panel, .right-panel {
  flex: 1;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  padding: 24px;
  overflow-y: auto;
}

.panel-title {
  font-size: 26px;
  font-weight: bold;
  color: #c00;
  margin-bottom: 20px;
  text-align: center;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

/* 待办管理区样式 */
.todo-management-area {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.search-bar {
  margin-bottom: 10px;
}

.task-list {
  background: #fff;
}

.task-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.task-title {
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.task-status-tag {
  margin-left: 10px;
}

.task-description {
  display: flex;
  align-items: center;
  gap: 15px;
  color: #999;
}

.material-required-tag {
  color: #c00;
  font-weight: bold;
}

.task-actions {
  display: flex;
  gap: 10px;
}

.submit-button {
  background-color: #c00;
  border-color: #c00;
}

.submit-button:hover {
  background-color: #a00;
  border-color: #a00;
}

.empty-list-footer {
  text-align: center;
  color: #999;
  padding: 10px;
}

/* 知识检索区样式 */
.knowledge-retrieval-area {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.search-results-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.result-item {
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background-color: #fafafa;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.file-name {
  font-weight: bold;
  font-size: 16px;
  color: #c00;
}

.download-link {
  color: #1890ff;
}

.summary {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.empty-knowledge-list {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}


/* AI 对话浮动按钮 - 与 ManagerHomePage 保持一致 */
.ai-chat-fab {
  position: fixed;
  right: 40px;
  bottom: 40px;
  width: 60px;
  height: 60px;
  background-color: #e6a23c;
  border-color: #e6a23c;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 100;
  display: flex;
  justify-content: center;
  align-items: center;
}

.ai-chat-fab:hover, .ai-chat-fab:focus {
  background-color: #d49533;
  border-color: #d49533;
}

.fab-icon {
  font-size: 30px;
  color: #fff;
}
</style>
