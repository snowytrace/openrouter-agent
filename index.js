const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10kb' }));
app.use(express.static('public'));

// ---------- 极简内存会话存储（适合 512MB 内存）----------
const sessions = new Map();
const MAX_SESSIONS = 100;     // 最多同时记住多少个用户会话
const MAX_MESSAGES = 16;      // 每个会话最多保留多少条历史（防止内存/上下文爆炸）

function getSession(id) {
  if (!sessions.has(id)) {
    if (sessions.size >= MAX_SESSIONS) {
      const oldest = sessions.keys().next().value;
      sessions.delete(oldest);
    }
    sessions.set(id, [
      { role: 'system', content: '你是一个简洁友好的 AI 助手。用中文回答，语言自然，不要啰嗦。' }
    ]);
  }
  return sessions.get(id);
}

// ---------- 路由 -----------

// 健康检查（可给 Uptime Robot 用，防止免费层休眠）
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', sessions: sessions.size });
});

// 聊天接口
app.post('/chat', async (req, res) => {
  const { message, sessionId = 'default' } = req.body || {};
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'message is required' });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'OPENROUTER_API_KEY not set' });
  }

  const messages = getSession(sessionId);
  messages.push({ role: 'user', content: message.trim().slice(0, 2000) });

  // 裁剪历史，保留 system + 最近几条
  if (messages.length > MAX_MESSAGES) {
    messages.splice(1, messages.length - MAX_MESSAGES);
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://abasthan.app',
        'X-Title': 'OpenRouter Agent (Abasthan Free)'
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages,
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: errText.slice(0, 500) });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || '(无回复)';
    messages.push({ role: 'assistant', content: reply });

    res.json({ reply, sessionId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 首页：聊天页面
app.get('/', (_req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`OpenRouter Agent listening on :${PORT}`);
});
