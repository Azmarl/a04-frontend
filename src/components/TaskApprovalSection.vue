<!-- TaskApprovalSection.vue -->
<template>
  <div class="task-approval-section">
    <h3>待审批任务</h3>
    <a-table :columns="columns" :data-source="pendingTasks" :pagination="false" rowKey="id" class="approval-table">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          <a class="task-title-link" @click="showDetail(record)">{{ record.name }}</a>
        </template>
        <template v-else-if="column.key === 'actions'">
          <a-button type="primary" size="small" class="approve-button" @click="approveTask(record.id)">
            批准
          </a-button>
          <a-button type="danger" size="small" class="reject-button" @click="rejectTask(record.id)">
            不批准
          </a-button>
        </template>
        <template v-else-if="column.key === 'status'">
          <a-tag color="orange">待审批</a-tag>
        </template>
      </template>
    </a-table>
    <a-empty v-if="pendingTasks.length === 0 && !loading" description="暂无待审批任务。"/>
  </div>
</template>

<script setup lang="ts">
import { ref, inject } from 'vue';
import { Modal } from 'ant-design-vue';

const emit = defineEmits(['task-approved-rejected']);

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

const loading = ref<boolean>(false);
const pendingTasks = ref<Task[]>([
  { id: 'T001', name: '支部党员大会召开申请', type: '会议申请', applicant: '第一党支部', applyDate: '2025-07-25', status: 'pending', description: '申请召开支部党员大会，讨论年度工作计划。', attachment: '/path/to/meeting_plan.pdf' },
  { id: 'T002', name: '主题党日活动方案', type: '活动方案', applicant: '第二党支部', applyDate: '2025-07-26', status: 'pending', description: '关于建党节主题党日活动的详细方案。', attachment: '/path/to/activity_plan.doc' },
  { id: 'T003', name: '新党员发展申请', type: '党员发展', applicant: '第三党支部', applyDate: '2025-07-27', status: 'pending', description: '关于发展预备党员张某某的申请。' },
]);

const columns = [
  { title: '任务名称', dataIndex: 'name', key: 'name' },
  { title: '申请人', dataIndex: 'applicant', key: 'applicant' },
  { title: '申请时间', dataIndex: 'applyDate', key: 'applyDate' },
  { title: '状态', dataIndex: 'status', key: 'status' },
  { title: '操作', key: 'actions', width: 180 },
];

// 注入父组件提供的显示详情的方法
const showGlobalTaskDetail = inject<(task: Task) => void>('showGlobalTaskDetail');
const handleGlobalApprove = inject<(id: string) => void>('handleGlobalApprove');
const handleGlobalReject = inject<(id: string) => void>('handleGlobalReject');


const showDetail = (task: Task) => {
  if (showGlobalTaskDetail) {
    showGlobalTaskDetail(task);
  } else {
    console.error('showGlobalTaskDetail function not provided via inject.');
    alert('无法显示任务详情，请检查父组件配置。');
  }
};

const approveTask = (id: string) => {
  Modal.confirm({
    title: '确认批准此任务吗？',
    content: '批准后任务状态将更新为已批准。',
    okText: '确认',
    cancelText: '取消',
    onOk() {
      console.log(`批准任务: ${id}`);
      // 模拟 API 调用
      setTimeout(() => {
        pendingTasks.value = pendingTasks.value.filter(task => task.id !== id);
        alert(`任务 ${id} 已批准！`);
        emit('task-approved-rejected'); // 通知父组件刷新
      }, 500);
    },
  });
};

const rejectTask = (id: string) => {
  Modal.confirm({
    title: '确认不批准此任务吗？',
    content: '不批准后任务状态将更新为已拒绝。',
    okText: '确认',
    cancelText: '取消',
    onOk() {
      console.log(`不批准任务: ${id}`);
      // 模拟 API 调用
      setTimeout(() => {
        pendingTasks.value = pendingTasks.value.filter(task => task.id !== id);
        alert(`任务 ${id} 已拒绝！`);
        emit('task-approved-rejected'); // 通知父组件刷新
      }, 500);
    },
  });
};
</script>

<style scoped>
.task-approval-section {
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
}

h3 {
  font-size: 20px;
  color: #333;
  margin-bottom: 15px;
}

.approval-table {
  margin-top: 15px;
}

.task-title-link {
  color: #c00; /* 任务标题链接颜色 */
  font-weight: bold;
}

.task-title-link:hover {
  text-decoration: underline;
}

.approve-button {
  background-color: #c00; /* 主红色 */
  border-color: #c00;
  margin-right: 8px;
}

.approve-button:hover, .approve-button:focus {
  background-color: #a00;
  border-color: #a00;
}

.reject-button {
  background-color: #e6a23c; /* 辅助黄色 */
  border-color: #e6a23c;
}

.reject-button:hover, .reject-button:focus {
  background-color: #d49533;
  border-color: #d49533;
}
</style>
