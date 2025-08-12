<template>
  <div class="chat-page-container">
    <div class="header">
      <div class="logo">
        <img src="../assets/party-logo-small.png" alt="党徽" class="logo-img" />
        <span class="title">AI智能对话</span>
      </div>
      <div class="header-actions">
        <a-button type="text" class="back-button" @click="goBack">
          <template #icon><ArrowLeftOutlined /></template>
          返回管理页
        </a-button>
      </div>
    </div>

    <div class="chat-content-wrapper">
      <div
        :class="['sidebar', { 'sidebar-visible': isSidebarExpanded }]"
        @mouseenter="isSidebarVisible = true"
        @mouseleave="handleMouseLeave"
      >
        <div class="sidebar-header">
          <a-tooltip :title="isSidebarPinned ? '取消固定' : '保持菜单展开'">
            <div class="pin-icon-wrapper" @click="togglePinSidebar">
              <MenuOutlined class="pin-icon" />
            </div>
          </a-tooltip>
        </div>

        <div class="sidebar-content">
          <a-button type="text" class="new-chat-button" @click="startNewChat">
            <template #icon><PlusOutlined /></template>
            发起新对话
          </a-button>

          <div class="recent-chats-title">近期对话</div>

          <ul class="history-list">
            <li
              v-for="chat in historicalChats"
              :key="chat.id"
              :class="['history-item', { 'history-item-active': activeChatId === chat.id }]"
              @click="selectHistoryChat(chat.id)"
            >
              {{ chat.title }}
            </li>
          </ul>
        </div>
      </div>

      <div class="main-chat-area">
        <div class="messages-display" ref="messagesContainer">
          <div v-for="(message, index) in currentChatMessages" :key="index" :class="['message-item', message.type]">
            <div class="message-bubble">
              <span v-if="message.type === 'ai'" class="message-icon">🤖</span>
              <span v-else class="message-icon">👤</span>
              <p class="message-text" v-html="formatMessage(message.text)"></p>
            </div>
          </div>
          <a-empty v-if="currentChatMessages.length === 0" description="开始您的AI智能对话吧！"/>
        </div>

        <div class="input-area">
          <a-textarea
            v-model:value="userInput"
            placeholder="请输入您的问题..."
            :rows="3"
            @pressEnter="handleEnter"
            class="user-input-textarea"
          />
          <a-button type="primary" class="send-button" @click="sendMessage" :loading="isSending">
            <template #icon><SendOutlined /></template>
            发送
          </a-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  PlusOutlined,
  SendOutlined,
  ArrowLeftOutlined,
  MenuOutlined, // 引入菜单图标
} from '@ant-design/icons-vue';
import { message as antMessage } from 'ant-design-vue';

// 定义消息接口
interface ChatMessage {
  type: 'user' | 'ai';
  text: string;
}

// 定义历史对话接口
interface HistoricalChat {
  id: string;
  title: string;
  messages: ChatMessage[];
}

const router = useRouter();

const isSidebarVisible = ref(false);
const isSidebarPinned = ref(false); // 新增：用于固定侧边栏
const userInput = ref('');
const currentChatMessages = ref<ChatMessage[]>([]);
const isSending = ref(false);
const messagesContainer = ref<HTMLElement | null>(null);

const activeChatId = ref<string | null>(null);

// 新增：计算属性判断侧边栏是否应该展开
const isSidebarExpanded = computed(() => isSidebarVisible.value || isSidebarPinned.value);

// 模拟历史对话数据
const historicalChats = ref<HistoricalChat[]>([
  { id: 'chat1', title: '党章学习问答', messages: [
    { type: 'user', text: '党章第一章主要讲了什么？' },
    { type: 'ai', text: '党章第一章主要阐述了党的性质、指导思想、奋斗目标和基本路线。它是党的总纲，规定了党的纲领和基本任务。' },
    { type: 'user', text: '党员的义务有哪些？' },
    { type: 'ai', text: '党员必须履行八项义务，包括学习党的理论、贯彻执行党的路线方针政策、密切联系群众、维护党的团结统一等。详细内容请参考《中国共产党章程》第一章第三条。' },
  ]},
  { id: 'chat2', title: '近期政策解读', messages: [
    { type: 'user', text: '关于乡村振兴的最新政策是什么？' },
    { type: 'ai', text: '近期中央发布了《关于全面推进乡村振兴加快农业农村现代化的意见》，即2025年中央一号文件，重点强调了巩固脱贫攻坚成果、发展乡村产业、加强乡村建设等内容。' },
  ]},
]);

watch(currentChatMessages.value, () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
  });
});

const startNewChat = () => {
  currentChatMessages.value = [];
  activeChatId.value = null;
  userInput.value = '';
  // 如果侧边栏没有被固定，则开始新对话时收起它
  if (!isSidebarPinned.value) {
    isSidebarVisible.value = false;
  }
  antMessage.success('已开启新对话！');
};

const selectHistoryChat = (chatId: string) => {
  const selectedChat = historicalChats.value.find(chat => chat.id === chatId);
  if (selectedChat) {
    currentChatMessages.value = selectedChat.messages;
    activeChatId.value = chatId;
    // 如果侧边栏没有被固定，则选择对话后收起它
    if (!isSidebarPinned.value) {
      isSidebarVisible.value = false;
    }
  }
};

// 新增：切换侧边栏固定状态
const togglePinSidebar = () => {
  isSidebarPinned.value = !isSidebarPinned.value;
};

// 新增：处理鼠标移出事件
const handleMouseLeave = () => {
  if (!isSidebarPinned.value) {
    isSidebarVisible.value = false;
  }
};

const sendMessage = async () => {
  const messageText = userInput.value.trim();
  if (!messageText) return;

  currentChatMessages.value.push({ type: 'user', text: messageText });
  userInput.value = '';
  isSending.value = true;

  try {
    const aiResponse = await mockAiResponse(messageText);
    currentChatMessages.value.push({ type: 'ai', text: aiResponse });
  } catch (error) {
    currentChatMessages.value.push({ type: 'ai', text: '抱歉，AI暂时无法响应，请稍后再试。' });
    console.error('AI响应失败:', error);
  } finally {
    isSending.value = false;
  }

  if (!activeChatId.value) {
    const newChatTitle = messageText.length > 15 ? messageText.substring(0, 15) + '...' : messageText;
    const newChatId = `chat${Date.now()}`;
    historicalChats.value.unshift({
      id: newChatId,
      title: newChatTitle,
      messages: [...currentChatMessages.value]
    });
    activeChatId.value = newChatId;
  } else {
    const existingChat = historicalChats.value.find(chat => chat.id === activeChatId.value);
    if (existingChat) {
      existingChat.messages = [...currentChatMessages.value];
    }
  }
};

const handleEnter = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
};

const mockAiResponse = (prompt: string): Promise<string> => {
  return new Promise(resolve => {
    setTimeout(() => {
      let response = '您好，请问有什么可以帮助您的？';
      if (prompt.includes('党章')) {
        response = '《中国共产党章程》是中国共产党的总章程，它规定了党的性质、指导思想、纲领、任务、组织原则和纪律。具体内容请查阅最新版党章。';
      } else if (prompt.includes('三会一课')) {
        response = '“三会一课”制度是党的基层组织生活的基本制度，是加强党员教育管理监督的重要载体。它包括支部党员大会、支部委员会会议、党小组会，以及党课。详细内容请参考相关党务工作规定。';
      } else if (prompt.includes('历史')) {
        response = '中国共产党自1921年成立以来，经历了新民主主义革命、社会主义革命和建设、改革开放等历史阶段，取得了举世瞩目的成就。欲了解更多党史信息，请明确您的具体问题。';
      }
      resolve(response);
    }, 1000);
  });
};

const formatMessage = (text: string): string => {
  return text.replace(/《中国共产党章程》/g, '<span class="highlight-text">《中国共产党章程》</span>');
};

const goBack = () => {
  router.push('/ManagerHomePage');
};
</script>

<style scoped>
/* 整体容器 */
.chat-page-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f0f2f5;
}

/* 顶部 Header 样式 */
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
  flex-shrink: 0;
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

.header-actions {
  display: flex;
  align-items: center;
}

.back-button {
  color: #fff;
  border-color: #fff;
}
.back-button:hover, .back-button:focus {
  color: #ffe6e6;
  border-color: #ffe6e6;
}

/* 聊天内容区域 */
.chat-content-wrapper {
  flex: 1;
  display: flex;
  overflow: hidden; /* 防止页面出现滚动条 */
}

/* 侧边栏: 修改为通过width控制 */
.sidebar {
  width: 50px; /* 折叠时的宽度 */
  background-color: #fff;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  padding: 15px 0;
  display: flex;
  flex-direction: column;
  flex-shrink: 0; /* 防止侧边栏被压缩 */
  transition: width 0.3s ease-in-out;
  overflow: hidden; /* 隐藏超出内容 */
  white-space: nowrap; /* 防止内部文字换行 */
}

/* 侧边栏展开时的样式 */
.sidebar-visible {
  width: 250px; /* 展开时的宽度 */
}

.sidebar-header {
  padding: 0 20px; /* 左右留出空间 */
  margin-bottom: 15px;
  flex-shrink: 0;
}

.pin-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  cursor: pointer;
  border-radius: 4px;
}
.pin-icon-wrapper:hover {
  background-color: #f0f0f0;
}
.pin-icon {
  font-size: 20px;
  color: #333;
}

/* 侧边栏展开后的内容区域 */
.sidebar-content {
  flex: 1;
  overflow: hidden;
  opacity: 0;
  transition: opacity 0.2s ease;
}
.sidebar-visible .sidebar-content {
  opacity: 1;
  transition-delay: 0.1s; /* 延迟显示，效果更自然 */
}

.new-chat-button {
  width: calc(100% - 40px);
  margin: 0 20px 20px 20px;
  text-align: left;
  font-size: 16px;
  padding: 8px 12px;
  height: auto;
  background-color: #f9f9f9;
  border: 1px solid #eee;
  color: #333;
}
.new-chat-button:hover {
  background-color: #f0f0f0;
  border-color: #ddd;
}

.recent-chats-title {
  padding: 0 20px;
  margin-bottom: 10px;
  font-size: 12px;
  color: #999;
  text-transform: uppercase;
}

/* 历史列表的显隐过渡 */
.history-list {
  list-style: none;
  padding: 0;
  margin: 0;
  height: calc(100% - 80px); /* 减去按钮和标题的大致高度 */
  overflow-y: auto;
}

.history-item {
  padding: 10px 20px;
  margin: 0 20px 8px 20px;
  background-color: transparent;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
  color: #555;
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-item:hover {
  background-color: #ffe6e6;
  color: #c00;
}

.history-item-active {
  background-color: #c00;
  color: #fff;
  font-weight: bold;
}

/* 主聊天区域: 移除了margin-left相关样式 */
.main-chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  padding: 20px;
  min-width: 0; /* 允许 flex item 收缩 */
}

/* 消息显示区 */
.messages-display {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  border: 1px solid #eee;
  border-radius: 8px;
  background-color: #f9f9f9;
  margin-bottom: 20px;
}

.message-item {
  display: flex;
  margin-bottom: 15px;
}

.message-item.user {
  justify-content: flex-end;
}

.message-item.ai {
  justify-content: flex-start;
}

.message-bubble {
  max-width: 70%;
  padding: 12px 18px;
  border-radius: 18px;
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.message-item.user .message-bubble {
  background-color: #c00;
  color: #fff;
  border-bottom-right-radius: 4px;
}

.message-item.ai .message-bubble {
  background-color: #e6a23c;
  color: #fff;
  border-bottom-left-radius: 4px;
}

.message-icon {
  font-size: 20px;
  line-height: 1;
  flex-shrink: 0;
}

.message-text {
  margin: 0;
  line-height: 1.6;
  word-wrap: break-word;
}

.highlight-text {
  font-weight: bold;
  color: #fff;
  background-color: rgba(0, 0, 0, 0.1);
  padding: 2px 4px;
  border-radius: 4px;
}

/* 输入区 */
.input-area {
  display: flex;
  gap: 15px;
  align-items: flex-end;
}

.user-input-textarea {
  flex: 1;
  border-radius: 8px;
  border: 1px solid #ddd;
  padding: 10px 15px;
  font-size: 16px;
  resize: vertical;
  min-height: 60px;
}

.user-input-textarea:focus {
  border-color: #c00;
  box-shadow: 0 0 0 2px rgba(192, 0, 0, 0.2);
  outline: none;
}

.send-button {
  background-color: #c00;
  border-color: #c00;
  height: 60px;
  width: 80px;
  font-size: 16px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
}

.send-button:hover, .send-button:focus {
  background-color: #a00;
  border-color: #a00;
}
</style>