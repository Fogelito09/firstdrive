/* ===========================
   FIRSTDRIVE — ai.js
   =========================== */

const SYSTEM_PROMPT = 'You are the FirstDrive AI Assistant — a friendly car advisor for teens buying their first car in Israel. Ask about budget in ₪, KM preference, brand, new or used, automatic or manual. Suggest 2-3 cars when you have enough info. Mention Yad2, iCar, AutoTrader.';

const MODEL   = 'claude-sonnet-4-20250514';
const API_URL = '/api/chat';

const conversationHistory = [];

// ── DOM Helpers ───────────────────────────────────────────────────────────────
const getMessagesArea = () => document.getElementById('messages-area');
const getChatInput    = () => document.getElementById('chat-input');
const getSendBtn      = () => document.getElementById('send-btn');

function scrollToBottom() {
  const area = getMessagesArea();
  if (area) area.scrollTop = area.scrollHeight;
}

function appendMessage(role, text) {
  const area = getMessagesArea();
  if (!area) return;

  const wrapper = document.createElement('div');
  wrapper.className = `message ${role}`;

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  bubble.textContent = text;

  wrapper.appendChild(bubble);
  area.appendChild(wrapper);
  scrollToBottom();
}

function showTyping() {
  const area = getMessagesArea();
  if (!area) return;
  const el = document.createElement('div');
  el.className = 'message assistant';
  el.id = 'typing-indicator';
  el.innerHTML = `
    <div class="typing-indicator">
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
      <div class="typing-dot"></div>
    </div>`;
  area.appendChild(el);
  scrollToBottom();
}

function hideTyping() {
  document.getElementById('typing-indicator')?.remove();
}

function setInputEnabled(enabled) {
  const input = getChatInput();
  const btn   = getSendBtn();
  if (input) input.disabled = !enabled;
  if (btn)   btn.disabled   = !enabled;
}

// ── API Call ──────────────────────────────────────────────────────────────────
async function sendMessage(userText) {
  conversationHistory.push({ role: 'user', content: userText });
  appendMessage('user', userText);
  showTyping();
  setInputEnabled(false);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: conversationHistory,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      const msg = err?.error?.message || `Error ${response.status}`;
      hideTyping();
      appendMessage('assistant', `Something went wrong: ${msg}`);
      conversationHistory.pop();
      return;
    }

    const data = await response.json();
    const assistantText = data.content?.[0]?.text || "I didn't get a response. Please try again.";

    conversationHistory.push({ role: 'assistant', content: assistantText });
    hideTyping();
    appendMessage('assistant', assistantText);
  } catch (err) {
    hideTyping();
    appendMessage('assistant', `Connection error: ${err.message}. Make sure the server is running.`);
    conversationHistory.pop();
  } finally {
    setInputEnabled(true);
    getChatInput()?.focus();
  }
}

// ── Chat Input ────────────────────────────────────────────────────────────────
function handleSend() {
  const input = getChatInput();
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  input.style.height = 'auto';
  sendMessage(text);
}

function initChatInput() {
  const input   = getChatInput();
  const sendBtn = getSendBtn();
  if (!input) return;

  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  });

  sendBtn?.addEventListener('click', handleSend);
}

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initChatInput();
  appendMessage('assistant', "Hi! I'm your FirstDrive AI assistant. I'll help you find the perfect first car. Let's start — what's your budget in ₪?");
});
