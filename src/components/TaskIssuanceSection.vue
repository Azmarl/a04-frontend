<!-- TaskIssuanceSection.vue -->
<template>
  <div class="task-issuance-section">
    <div class="header-row">
      <a-button type="primary" class="issue-task-button" @click="toggleIssuanceInput">
        <template #icon><PlusOutlined /></template>
        任务发布
      </a-button>
      <!-- 任务发布输入框，向右滑入 -->
      <transition name="slide-fade">
        <div v-if="showIssuanceInput" class="issuance-input-wrapper">
          <a-textarea
            v-model:value="taskContent"
            placeholder="eg：请帮我下发一个明天下午两点的主题党日任务，在多功能厅302召开，需要本支部所有的党员参加。"
            :rows="4"
            class="task-content-textarea"
          />
          <div class="input-actions">
            <a-button type="primary" class="submit-task-button" @click="submitTask" :loading="loading">
              确认
            </a-button>
            <a-button class="cancel-button" @click="toggleIssuanceInput">取消</a-button>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { PlusOutlined } from '@ant-design/icons-vue';

const emit = defineEmits(['task-issued']);

const showIssuanceInput = ref<boolean>(false);
const taskContent = ref<string>('');
const loading = ref<boolean>(false);

const toggleIssuanceInput = () => {
  showIssuanceInput.value = !showIssuanceInput.value;
  if (!showIssuanceInput.value) {
    taskContent.value = ''; // 关闭时清空内容
  }
};

const submitTask = () => {
  if (!taskContent.value.trim()) {
    alert('任务内容不能为空！');
    return;
  }
  loading.value = true;
  console.log('发布任务内容:', taskContent.value);
  // 模拟 API 调用，这里可以集成 AI 智能解析任务内容
  setTimeout(() => {
    loading.value = false;
    alert('任务发布成功！');
    taskContent.value = '';
    showIssuanceInput.value = false;
    emit('task-issued'); // 通知父组件刷新任务列表
  }, 1500);
};
</script>

<style scoped>
.task-issuance-section {
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
}

.header-row {
  display: flex;
  align-items: flex-start; /* 顶部对齐，让输入框在按钮旁边 */
  gap: 15px; /* 按钮和输入框之间的间距 */
}

.issue-task-button {
  background-color: #c00; /* 主红色 */
  border-color: #c00;
  height: 40px;
  font-size: 16px;
  white-space: nowrap; /* 防止文字换行 */
}

.issue-task-button:hover, .issue-task-button:focus {
  background-color: #a00;
  border-color: #a00;
}

.issuance-input-wrapper {
  flex: 1; /* 输入框占据剩余空间 */
  display: flex;
  flex-direction: column;
  gap: 10px;
  background-color: #f9f9f9;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 15px;
}

.task-content-textarea {
  resize: vertical; /* 允许垂直拖动调整大小 */
}

.input-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.submit-task-button {
  background-color: #c00;
  border-color: #c00;
}

.submit-task-button:hover, .submit-task-button:focus {
  background-color: #a00;
  border-color: #a00;
}

.cancel-button {
  background-color: #fff;
  border-color: #d9d9d9;
  color: #333;
}

.cancel-button:hover, .cancel-button:focus {
  color: #c00;
  border-color: #c00;
}

/* 过渡动画 */
.slide-fade-enter-active, .slide-fade-leave-active {
  transition: all 0.3s ease;
}
.slide-fade-enter-from, .slide-fade-leave-to {
  transform: translateX(20px); /* 从右侧滑入 */
  opacity: 0;
}
</style>
