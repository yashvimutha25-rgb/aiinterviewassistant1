/* =========================================================
   PrepStack - AI CHATBOT
   Career advice and interview preparation assistant
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
  // DOM elements
  const messagesContainer = document.getElementById('chatbotMessages');
  const welcomeScreen = document.getElementById('chatbotWelcome');
  const inputField = document.getElementById('chatbotInput');
  const sendButton = document.getElementById('chatbotSendBtn');
  const quickActions = document.getElementById('quickActions');

  // Chat state
  let chatHistory = [];
  let isTyping = false;

  // Load chat history from localStorage
  loadChatHistory();

  // Event listeners
  if (sendButton) {
    sendButton.addEventListener('click', sendMessage);
  }

  if (inputField) {
    inputField.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
  }

  // Quick action buttons
  if (quickActions) {
    quickActions.addEventListener('click', (e) => {
      if (e.target.classList.contains('quick-action-btn')) {
        const question = e.target.dataset.question;
        if (question) {
          inputField.value = question;
          sendMessage();
        }
      }
    });
  }

  // ===================== SEND MESSAGE =====================

  async function sendMessage() {
    if (!inputField || isTyping) return;

    const message = inputField.value.trim();
    if (!message) return;

    // Hide welcome screen
    if (welcomeScreen) {
      welcomeScreen.style.display = 'none';
    }

    // Hide quick actions after first message
    if (quickActions) {
      quickActions.style.display = 'none';
    }

    // Add user message to UI
    addMessageToUI('user', message);
    
    // Add to history
    chatHistory.push({ role: 'user', content: message });
    saveChatHistory();

    // Clear input
    inputField.value = '';

    // Show typing indicator
    showTypingIndicator();

    // Get AI response
    try {
      const response = await getAIResponse(message);
      
      // Remove typing indicator
      hideTypingIndicator();

      // Add AI response to UI
      addMessageToUI('ai', response);
      
      // Add to history
      chatHistory.push({ role: 'ai', content: response });
      saveChatHistory();

    } catch (error) {
      hideTypingIndicator();
      addMessageToUI('ai', 'I apologize, but I encountered an error. Please make sure your Gemini API key is configured in Settings, or try again later.');
      console.error('Chatbot error:', error);
    }
  }

  // ===================== ADD MESSAGE TO UI =====================

  function addMessageToUI(role, content) {
    if (!messagesContainer) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `chatbot-message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? '👤' : '🤖';

    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    
    const messageText = document.createElement('p');
    messageText.textContent = content;
    
    messageContent.appendChild(messageText);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(messageContent);

    messagesContainer.appendChild(messageDiv);

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // ===================== TYPING INDICATOR =====================

  function showTypingIndicator() {
    if (!messagesContainer || isTyping) return;

    isTyping = true;

    const typingDiv = document.createElement('div');
    typingDiv.className = 'chatbot-message ai';
    typingDiv.id = 'typingIndicator';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = '🤖';

    const typingContent = document.createElement('div');
    typingContent.className = 'message-content';
    typingContent.innerHTML = `
      <div class="typing-indicator">
        <span></span>
        <span></span>
        <span></span>
      </div>
    `;

    typingDiv.appendChild(avatar);
    typingDiv.appendChild(typingContent);
    messagesContainer.appendChild(typingDiv);

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function hideTypingIndicator() {
    isTyping = false;
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
      typingIndicator.remove();
    }
  }

  // ===================== AI RESPONSE =====================

  async function getAIResponse(userMessage) {
    const apiKey = getGeminiApiKey();
    
    if (!apiKey) {
      return "I'd love to help you, but I need a Gemini API key to provide intelligent responses. Please add your API key in Settings to enable the AI assistant. In the meantime, I can offer some general career advice:\n\n1. **Technical Interviews**: Practice coding problems on platforms like LeetCode, focus on data structures and algorithms.\n\n2. **Resume Writing**: Keep it concise (1-2 pages), highlight achievements with metrics, and tailor it to each job application.\n\n3. **Communication**: Practice the STAR method for behavioral questions (Situation, Task, Action, Result).\n\n4. **Job Search**: Network actively, optimize your LinkedIn profile, and apply strategically rather than mass-applying.";
    }

    // Build context from chat history
    const contextPrompt = buildContextPrompt(userMessage);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: contextPrompt
              }]
            }]
          })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      const data = await response.json();
      const aiResponse = data.candidates[0].content.parts[0].text;
      
      return aiResponse;

    } catch (error) {
      console.error('Gemini API error:', error);
      throw error;
    }
  }

  // ===================== CONTEXT MANAGEMENT =====================

  function buildContextPrompt(currentMessage) {
    // System prompt
    const systemPrompt = `You are PrepStack AI, a helpful career coach and interview preparation assistant. 
Your role is to provide practical, actionable advice on:
- Career development and planning
- Interview preparation (technical, behavioral, HR)
- Resume and CV writing
- Job search strategies
- Skill development
- Professional networking

Guidelines:
- Be encouraging and supportive
- Provide specific, actionable advice
- Use examples when helpful
- Keep responses concise but thorough (2-4 paragraphs max)
- If asked about something outside your expertise, politely redirect to career-related topics
- Use a professional yet friendly tone`;

    // Build conversation context (last 5 exchanges)
    let context = systemPrompt + '\n\n';
    
    if (chatHistory.length > 0) {
      context += 'Previous conversation:\n';
      const recentHistory = chatHistory.slice(-5); // Last 5 messages
      recentHistory.forEach(msg => {
        context += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}\n`;
      });
      context += '\n';
    }

    context += `User: ${currentMessage}\nAssistant:`;

    return context;
  }

  // ===================== CHAT HISTORY =====================

  function saveChatHistory() {
    try {
      localStorage.setItem('chatbotHistory', JSON.stringify(chatHistory));
    } catch (e) {
      console.error('Failed to save chat history:', e);
    }
  }

  function loadChatHistory() {
    try {
      const saved = localStorage.getItem('chatbotHistory');
      if (saved) {
        chatHistory = JSON.parse(saved);
        
        // Display previous messages
        if (chatHistory.length > 0 && messagesContainer) {
          if (welcomeScreen) {
            welcomeScreen.style.display = 'none';
          }
          if (quickActions) {
            quickActions.style.display = 'none';
          }

          chatHistory.forEach(msg => {
            addMessageToUI(msg.role, msg.content);
          });
        }
      }
    } catch (e) {
      console.error('Failed to load chat history:', e);
    }
  }

  function clearChatHistory() {
    chatHistory = [];
    localStorage.removeItem('chatbotHistory');
    
    // Reset UI
    if (messagesContainer) {
      messagesContainer.innerHTML = '';
    }
    if (welcomeScreen) {
      welcomeScreen.style.display = 'block';
      messagesContainer.appendChild(welcomeScreen);
    }
    if (quickActions) {
      quickActions.style.display = 'flex';
    }
  }

  // ===================== UTILITY FUNCTIONS =====================

  /**
   * Get Gemini API key from settings
   * @returns {string}
   */
  function getGeminiApiKey() {
    return localStorage.getItem('geminiApiKey') || '';
  }

  // ===================== EXPORT FOR GLOBAL ACCESS =====================

  window.clearChatbotHistory = clearChatHistory;
});