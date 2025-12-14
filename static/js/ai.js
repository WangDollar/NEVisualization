document.addEventListener('DOMContentLoaded', function () {
  // AI聊天相关元素
  const aiNavLink = document.querySelector('.ai-nav-link');
  const contentWrapper = document.querySelector('.content-wrapper');
  const mainContentElement = document.querySelector('.main-container .content-wrapper');

  // 存储聊天历史
  let chatHistory = [];

  // Avatar SVGs
  const AI_AVATAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 16h2v-2h-2v2zm1.17-6.83c-.76 0-1.17-.67-1.17-1.5 0-.83.41-1.5 1.17-1.5.76 0 1.17.67 1.17 1.5 0 .83-.41 1.5-1.17 1.5zM12 12c-1.1 0-2 .9-2 2h4c0-1.1-.9-2-2-2z"></path></svg>';
  const USER_AVATAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM12 6c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm0 14c-2.03 0-3.9-.73-5.35-1.94C7.58 16.22 9.62 15 12 15s4.42 1.22 5.35 3.06C15.9 19.27 14.03 20 12 20z"></path></svg>';

  // 加载Markdown解析库
  // 这里我们动态添加marked.js库
  const markedScript = document.createElement('script');
  markedScript.src = 'https://cdn.jsdelivr.net/npm/marked/marked.min.js';
  document.head.appendChild(markedScript);

  // AI导航链接点击事件
  if (aiNavLink) {
    aiNavLink.addEventListener('click', function (e) {
      e.preventDefault();

      // 更新导航栏活跃状态
      document.querySelectorAll('.side-menu a').forEach(link => {
        link.classList.remove('is-active');
      });
      aiNavLink.classList.add('is-active');

      // 渲染AI聊天界面
      renderAIChatInterface();
    });
  }

  // 渲染AI聊天界面
  function renderAIChatInterface() {
    // 清空当前内容
    mainContentElement.innerHTML = '';

    // 创建AI聊天容器
    const aiChatContainer = document.createElement('div');
    aiChatContainer.className = 'ai-chat-container';

    // 创建聊天头部
    const chatHeader = document.createElement('div');
    chatHeader.className = 'chat-header';
    chatHeader.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M12 16v-4"></path>
        <path d="M12 8h.01"></path>
      </svg>
      <span>新能源汽车智能助手</span>
      <button class="clear-chat-button" title="Clear Chat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          <line x1="10" y1="11" x2="10" y2="17"></line>
          <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
      </button>
    `;

    // 创建消息区域
    const chatMessages = document.createElement('div');
    chatMessages.className = 'chat-messages';

    // 添加欢迎消息
    const welcomeMessage = document.createElement('div');
    welcomeMessage.className = 'message ai-message';
    welcomeMessage.innerHTML = `
      <div class="avatar ai-avatar">
        ${AI_AVATAR_SVG}
      </div>
      <div class="message-content">你好！我是新能源汽车智能助手。你可以询问我关于电动汽车、充电设施、政策补贴等任何问题。</div>
    `;
    chatMessages.appendChild(welcomeMessage);

    // 渲染历史消息
    chatHistory.forEach(msg => {
      const messageElement = document.createElement('div');
      messageElement.className = `message ${msg.sender}-message`;

      if (msg.sender === 'user') {
        messageElement.innerHTML = `
          <div class="avatar user-avatar">
            ${USER_AVATAR_SVG}
          </div>
          <div class="message-content">${msg.text}</div>
        `;
      } else {
        messageElement.innerHTML = `
          <div class="avatar ai-avatar">
            ${AI_AVATAR_SVG}
          </div>
          <div class="message-content markdown-content">${parseMarkdown(msg.text)}</div>
        `;
      }

      chatMessages.appendChild(messageElement);
    });

    // 创建输入区域
    const chatInputContainer = document.createElement('div');
    chatInputContainer.className = 'chat-input-container';

    const chatInput = document.createElement('input');
    chatInput.className = 'chat-input';
    chatInput.type = 'text';
    chatInput.placeholder = '输入你的问题...';

    const sendButton = document.createElement('button');
    sendButton.className = 'send-button';
    sendButton.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
      </svg>
    `;

    // 添加发送消息事件
    sendButton.addEventListener('click', () => sendMessage(chatInput, chatMessages, sendButton));
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        sendMessage(chatInput, chatMessages, sendButton);
      }
    });

    chatInputContainer.appendChild(chatInput);
    chatInputContainer.appendChild(sendButton);

    // "Clear Chat" button event listener
    const clearChatButton = chatHeader.querySelector('.clear-chat-button');
    clearChatButton.addEventListener('click', () => {
      chatHistory = [];
      renderAIChatInterface(); // Re-render to show empty chat with welcome message
    });

    // 组装聊天界面
    aiChatContainer.appendChild(chatHeader);
    aiChatContainer.appendChild(chatMessages);
    aiChatContainer.appendChild(chatInputContainer);

    // 添加到主内容区
    mainContentElement.appendChild(aiChatContainer);

    // 焦点到输入框
    chatInput.focus();
  }

  // 解析Markdown文本
  function parseMarkdown(text) {
    if (typeof marked !== 'undefined') {
      return marked.parse(text);
    } else {
      // 如果marked库还没加载完成，简单处理一下换行
      return text.replace(/\n/g, '<br>');
    }
  }

  // 发送消息函数
  function sendMessage(inputElement, messagesElement, sendBtn) {
    const message = inputElement.value.trim();
    if (!message) return;

    // 清空输入
    inputElement.value = '';

    // 禁用输入和发送按钮
    inputElement.disabled = true;
    sendBtn.disabled = true;
    sendBtn.classList.add('disabled');

    // 添加用户消息到界面
    const userMessageElement = document.createElement('div');
    userMessageElement.className = 'message user-message';
    userMessageElement.innerHTML = `
      <div class="avatar user-avatar">
        ${USER_AVATAR_SVG}
      </div>
      <div class="message-content">${message}</div>
    `;
    messagesElement.appendChild(userMessageElement);

    // 添加到历史
    chatHistory.push({ sender: 'user', text: message });

    // 滚动到底部
    messagesElement.scrollTop = messagesElement.scrollHeight;

    // 显示AI思考中
    const thinkingElement = document.createElement('div');
    thinkingElement.className = 'thinking';
    thinkingElement.innerHTML = `
      <span>思考中</span>
      <div class="thinking-dots">
        <div class="dot"></div>
        <div class="dot"></div>
        <div class="dot"></div>
      </div>
    `;
    messagesElement.appendChild(thinkingElement);

    // 打印调试信息
    console.log('发送消息到服务器:', message);
    console.log('历史记录:', chatHistory);

    // 调用Flask后端API
    fetch('/api/ai_chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message: message, history: chatHistory }),
    })
      .then(response => {
        console.log('收到服务器响应:', response.status, response.statusText);
        return response.json();
      })
      .then(data => {
        console.log('解析响应数据:', data);

        // 移除思考中状态
        messagesElement.removeChild(thinkingElement);

        // 添加AI回复
        const aiMessageElement = document.createElement('div');
        aiMessageElement.className = 'message ai-message';
        const aiResponseText = data.response || '抱歉，我暂时无法提供回复。请稍后再试。';
        aiMessageElement.innerHTML = `
        <div class="avatar ai-avatar">
          ${AI_AVATAR_SVG}
        </div>
        <div class="message-content markdown-content">${parseMarkdown(aiResponseText)}</div>
      `;
        messagesElement.appendChild(aiMessageElement);

        // 添加到历史
        chatHistory.push({ sender: 'ai', text: aiResponseText });

        // 滚动到底部
        messagesElement.scrollTop = messagesElement.scrollHeight;
      })
      .catch(error => {
        console.error('AI回复错误:', error);

        // 移除思考中状态
        messagesElement.removeChild(thinkingElement);

        // 显示错误消息
        const errorElement = document.createElement('div');
        errorElement.className = 'message ai-message';
        errorElement.innerHTML = `
        <div class="avatar ai-avatar">
          ${AI_AVATAR_SVG}
        </div>
        <div class="message-content">抱歉，我暂时无法回答你的问题。错误信息: ${error.message}</div>
      `;
        messagesElement.appendChild(errorElement);
      })
      .finally(() => {
        // 重新启用输入和发送按钮
        inputElement.disabled = false;
        sendBtn.disabled = false;
        sendBtn.classList.remove('disabled');
        inputElement.focus();
      });
  }
});
