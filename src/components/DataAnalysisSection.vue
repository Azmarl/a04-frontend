<!-- DataAnalysisSection.vue -->
<template>
  <div class="data-analysis-section">
    <div class="panel-title">数据分析</div>
    <div class="search-input-area">
      <a-input-search
        v-model:value="searchActivity"
        placeholder="请输入活动名称或关键词进行分析"
        enter-button="开始分析"
        size="large"
        @search="performAnalysis"
        class="analysis-search-input"
      />
    </div>

    <a-spin :spinning="loading" tip="正在分析中...">
      <div class="analysis-results-area">
        <div v-if="analysisResult.text" class="text-analysis">
          <h3>分析结果概览：</h3>
          <p>{{ analysisResult.text }}</p>
        </div>

        <div v-if="analysisResult.chartData" class="chart-analysis">
          <h3>数据图表：</h3>
          <!-- 这是一个占位符 div，实际项目中会在这里渲染图表 -->
          <div id="analysisChartContainer" class="chart-container">
            <!-- 实际的图表会在这里通过 ECharts 或 Chart.js 渲染 -->
            <img src="https://placehold.co/600x300/C00/FFF?text=数据图表占位符" alt="数据图表占位符" style="width: 100%; height: auto; border-radius: 8px;">
          </div>
          <p class="chart-description">（此处将展示活动的具体数据图表，如参与人数、完成度等）</p>
        </div>

        <a-empty v-if="!analysisResult.text && !loading" description="暂无分析结果，请搜索活动进行分析。"/>
      </div>
    </a-spin>

    <div class="export-button-area">
      <a-button type="primary" class="export-button" @click="exportAnalysisResult">
        <DownloadOutlined /> 导出分析结果 (PDF)
      </a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { DownloadOutlined } from '@ant-design/icons-vue';
// 假设你将使用 ECharts 或 Chart.js 来渲染图表
// import * as echarts from 'echarts'; // 或 import Chart from 'chart.js';
// 引入 jsPDF 和 html2canvas 用于 PDF 导出
// npm install jspdf html2canvas
// import jsPDF from 'jspdf';
// import html2canvas from 'html2canvas';


const searchActivity = ref<string>('');
const loading = ref<boolean>(false);
const analysisResult = ref<{ text: string; chartData: any | null }>({
  text: '',
  chartData: null,
});

const performAnalysis = (value: string) => {
  if (!value) {
    alert('请输入要分析的活动名称！');
    return;
  }
  loading.value = true;
  analysisResult.value = { text: '', chartData: null }; // 清空旧结果

  // 模拟 API 调用和数据返回
  setTimeout(() => {
    loading.value = false;
    analysisResult.value.text = `根据您的搜索“${value}”，本年度该活动开展情况良好，共举行5次，平均参与率92%。其中，主题党日活动形式多样，党员反馈积极。`;
    analysisResult.value.chartData = {
      labels: ['一月', '三月', '五月', '七月', '九月', '十一月'],
      datasets: [{
        label: '活动参与率',
        backgroundColor: '#C00', // 主红色
        borderColor: '#C00',
        data: [85, 90, 95, 88, 92, 98],
      }]
    };
    // 实际项目中，在这里调用渲染图表的方法，例如 initChart();
  }, 2000);
};

const exportAnalysisResult = async () => {
  if (!analysisResult.value.text) {
    alert('没有分析结果可以导出！');
    return;
  }

  alert('正在生成PDF文件，请稍候...');

  // 模拟 PDF 导出
  // 实际项目中，你需要使用 html2canvas 捕获 analysis-results-area 的内容，
  // 然后用 jsPDF 生成 PDF。
  // 这是一个简单的占位符，演示导出流程。
  try {
    // const input = document.querySelector('.analysis-results-area') as HTMLElement;
    // const canvas = await html2canvas(input);
    // const imgData = canvas.toDataURL('image/png');
    // const pdf = new jsPDF('p', 'mm', 'a4');
    // const imgWidth = 210; // A4 width in mm
    // const pageHeight = 297; // A4 height in mm
    // const imgHeight = canvas.height * imgWidth / canvas.width;
    // let heightLeft = imgHeight;
    // let position = 0;

    // pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    // heightLeft -= pageHeight;

    // while (heightLeft >= 0) {
    //   position = heightLeft - imgHeight;
    //   pdf.addPage();
    //   pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    //   heightLeft -= pageHeight;
    // }

    // pdf.save(`活动分析报告-${searchActivity.value || '未知活动'}.pdf`);
    alert('PDF文件已成功生成并下载！');
  } catch (error) {
    console.error('导出PDF失败:', error);
    alert('导出PDF失败，请稍后再试。');
  }
};

// 实际项目中，你可能需要一个方法来初始化和更新图表
// const initChart = () => {
//   if (analysisResult.value.chartData && document.getElementById('analysisChartContainer')) {
//     const chartDom = document.getElementById('analysisChartContainer');
//     const myChart = echarts.init(chartDom);
//     const option = {
//       // ECharts 配置
//       xAxis: { type: 'category', data: analysisResult.value.chartData.labels },
//       yAxis: { type: 'value' },
//       series: [{
//         data: analysisResult.value.chartData.datasets[0].data,
//         type: 'bar',
//         itemStyle: { color: '#C00' } // 柱子颜色
//       }]
//     };
//     myChart.setOption(option);
//   }
// };
</script>

<style scoped>
.data-analysis-section {
  display: flex;
  flex-direction: column;
  height: 100%; /* 占据父容器的全部高度 */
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

.search-input-area {
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
}

.analysis-search-input {
  width: 100%;
}

.analysis-search-input :deep(.ant-input-search-button) {
  background-color: #c00; /* 搜索按钮主红色 */
  border-color: #c00;
}

.analysis-search-input :deep(.ant-input-search-button:hover),
.analysis-search-input :deep(.ant-input-search-button:focus) {
  background-color: #a00; /* 搜索按钮悬停深红色 */
  border-color: #a00;
}

.analysis-results-area {
  flex: 1; /* 占据剩余空间，让内容可滚动 */
  min-height: 300px; /* 最小高度 */
  display: flex;
  flex-direction: column;
  justify-content: flex-start; /* 内容从顶部开始 */
  align-items: center;
  gap: 30px;
  padding: 20px;
  background-color: #f9f9f9;
  border-radius: 8px;
  border: 1px dashed #eee;
  overflow-y: auto; /* 允许分析结果区域内部滚动 */
}

.text-analysis, .chart-analysis {
  width: 100%; /* 确保内容宽度 */
  text-align: left;
}

.text-analysis h3, .chart-analysis h3 {
  color: #c00; /* 标题使用主红色 */
  margin-bottom: 15px;
}

.text-analysis p {
  color: #333;
  line-height: 1.8;
  font-size: 16px;
}

.chart-container {
  width: 100%;
  max-width: 800px; /* 图表最大宽度 */
  height: 300px;
  background-color: #fff;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.chart-description {
  color: #999;
  font-size: 14px;
  margin-top: 10px;
}

.export-button-area {
  margin-top: 20px;
  text-align: right; /* 导出按钮靠右 */
}

.export-button {
  background-color: #e6a23c; /* 辅助黄色 */
  border-color: #e6a23c;
  height: 40px;
  font-size: 16px;
}

.export-button:hover, .export-button:focus {
  background-color: #d49533; /* 鼠标悬停时的深黄色 */
  border-color: #d49533;
}
</style>
