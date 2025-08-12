<!-- TaskTrackingSection.vue -->
<template>
  <div class="task-tracking-section">
    <h3>全部任务追踪</h3>
    <a-select
      v-model:value="selectedTaskForTracking"
      placeholder="请选择要追踪的任务"
      style="width: 100%; margin-bottom: 20px;"
      size="large"
      :options="taskOptions"
      @change="loadTaskProgress"
    />

    <a-spin :spinning="loading" tip="正在加载任务进度...">
      <div class="task-progress-display">
        <a-empty v-if="!selectedTaskForTracking || !taskProgress.length" description="请选择一个任务来查看其追踪进度。"/>
        <a-steps v-else :current="currentStep" :status="stepStatus" direction="vertical" class="custom-steps">
          <a-step v-for="(step, index) in taskProgress" :key="index" :title="step.title" :description="step.description">
            <template #icon v-if="step.icon">
              <component :is="step.icon" />
            </template>
          </a-step>
        </a-steps>
      </div>
    </a-spin>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons-vue';

// 定义任务进度步骤的接口
interface TaskStep {
  title: string;
  description: string;
  status: 'wait' | 'process' | 'finish' | 'error';
  icon?: any; // Ant Design Vue icon component
}

const selectedTaskForTracking = ref<string | undefined>(undefined);
const loading = ref<boolean>(false);

// 模拟任务选项 (这里可以从后端获取所有任务列表)
const taskOptions = ref([
  { value: 'task1', label: '三会一课学习活动（2025年Q2）' },
  { value: 'task2', label: '主题党日活动（建党节）' },
  { value: 'task3', label: '党员民主评议（2024年度）' },
  { value: 'task4', label: '支部换届选举工作' },
]);

// 模拟任务进度数据 (后端动态生成)
const allTaskProgress: { [key: string]: TaskStep[] } = {
  task1: [
    { title: '任务已下发', description: '2025-04-01', status: 'finish', icon: PlayCircleOutlined },
    { title: '支部学习中', description: '各支部正在组织学习和讨论。', status: 'process', icon: LoadingOutlined },
    { title: '学习成果上报', description: '预计2025-06-15完成上报。', status: 'wait', icon: ClockCircleOutlined },
    { title: '成果审核', description: '待上级部门审核。', status: 'wait', icon: ClockCircleOutlined },
    { title: '任务完成', description: '所有学习活动已完成并归档。', status: 'wait', icon: CheckCircleOutlined },
  ],
  task2: [
    { title: '任务已下发', description: '2025-06-20', status: 'finish', icon: PlayCircleOutlined },
    { title: '活动准备中', description: '场地、物资、人员正在协调。', status: 'finish', icon: CheckCircleOutlined },
    { title: '活动进行中', description: '2025-07-01 14:00-16:00', status: 'process', icon: LoadingOutlined },
    { title: '活动总结与上报', description: '待活动结束后进行。', status: 'wait', icon: ClockCircleOutlined },
    { title: '任务完成', description: '主题党日活动已圆满完成。', status: 'wait', icon: CheckCircleOutlined },
  ],
  task3: [
    { title: '任务已下发', description: '2024-11-01', status: 'finish', icon: PlayCircleOutlined },
    { title: '党员自评', description: '已完成。', status: 'finish', icon: CheckCircleOutlined },
    { title: '支部互评', description: '已完成。', status: 'finish', icon: CheckCircleOutlined },
    { title: '结果公示', description: '公示期已结束。', status: 'finish', icon: CheckCircleOutlined },
    { title: '任务完成', description: '任务已完成并归档。', status: 'finish', icon: CheckCircleOutlined },
  ],
  task4: [
    { title: '换届任务下发', description: '2025-03-01', status: 'finish', icon: PlayCircleOutlined },
    { title: '筹备组成立', description: '筹备组已组建完成。', status: 'finish', icon: CheckCircleOutlined },
    { title: '候选人提名', description: '已完成候选人提名和考察。', status: 'finish', icon: CheckCircleOutlined },
    { title: '大会召开', description: '支部党员大会已召开，完成投票。', status: 'finish', icon: CheckCircleOutlined },
    { title: '新班子备案', description: '新一届支部班子已报上级党委备案。', status: 'process', icon: LoadingOutlined },
    { title: '任务完成', description: '换届工作全部完成。', status: 'wait', icon: ClockCircleOutlined },
  ],
};

const taskProgress = ref<TaskStep[]>([]);

// 计算当前步骤和状态
const currentStep = computed(() => {
  const processIndex = taskProgress.value.findIndex(step => step.status === 'process');
  if (processIndex !== -1) {
    return processIndex;
  }
  // 如果没有进行中的，则看最后一个完成的
  const lastFinishIndex = taskProgress.value.reduce((lastIndex, step, index) => {
    return step.status === 'finish' ? index : lastIndex;
  }, -1);
  return lastFinishIndex + 1; // 当前步骤是下一个待处理的，或者如果都完成了就是总数
});

const stepStatus = computed<'wait' | 'process' | 'finish' | 'error'>(() => {
  const processStep = taskProgress.value.find(step => step.status === 'process');
  if (processStep) {
    return 'process';
  }
  const errorStep = taskProgress.value.find(step => step.status === 'error');
  if (errorStep) {
    return 'error';
  }
  return 'finish'; // 如果没有进行中或错误的，则认为已完成
});


const loadTaskProgress = (value: string) => {
  loading.value = true;
  taskProgress.value = []; // 清空旧数据
  console.log(`加载任务 ${value} 的进度`);

  setTimeout(() => {
    loading.value = false;
    const progress = allTaskProgress[value];
    if (progress) {
      taskProgress.value = progress;
    } else {
      alert('未找到该任务的进度信息。');
    }
  }, 800);
};
</script>

<style scoped>
.task-tracking-section {
  padding: 15px 0;
}

h3 {
  font-size: 20px;
  color: #333;
  margin-bottom: 15px;
}

.task-progress-display {
  min-height: 250px; /* 确保有足够高度展示步骤条 */
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  border: 1px dashed #eee;
}

/* Ant Design Steps 样式定制 */
.custom-steps :deep(.ant-steps-item-process .ant-steps-item-icon) {
  background-color: #c00; /* 进行中的图标背景 */
  border-color: #c00;
}

.custom-steps :deep(.ant-steps-item-process .ant-steps-item-title) {
  color: #c00; /* 进行中的标题颜色 */
}

.custom-steps :deep(.ant-steps-item-finish .ant-steps-item-icon) {
  border-color: #e6a23c; /* 完成的图标边框 */
  color: #e6a23c; /* 完成的图标颜色 */
}

.custom-steps :deep(.ant-steps-item-finish > .ant-steps-item-container > .ant-steps-item-content > .ant-steps-item-title::after) {
  background-color: #e6a23c; /* 完成的连接线 */
}
</style>
