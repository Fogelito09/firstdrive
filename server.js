require('dotenv').config();
const express = require('express');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;
const KEY  = process.env.GROQ_KEY;

if (!KEY) {
  console.error('ERROR: GROQ_KEY is not set in .env — please add it and restart.');
  process.exit(1);
}

app.use(express.json());
app.use(express.static(path.join(__dirname), { extensions: ['html'] }));

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, system, max_tokens } = req.body;

    // Groq uses OpenAI-compatible format: system goes as first message
    const groqMessages = [
      { role: 'system', content: system },
      ...messages,
    ];

    const body = JSON.stringify({
      model: 'llama-3.1-8b-instant',
      max_tokens: max_tokens || 1024,
      messages: groqMessages,
    });

    console.log('→ Groq request:', body.slice(0, 200));

    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KEY}`,
      },
      body,
    });

    const data = await upstream.json();
    console.log('← Groq status:', upstream.status, JSON.stringify(data).slice(0, 300));

    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: { message: data?.error?.message || 'Groq error' } });
    }

    // Normalize to Anthropic-style response so ai.js stays unchanged
    const text = data.choices?.[0]?.message?.content || '';
    res.json({ content: [{ type: 'text', text }] });

  } catch (err) {
    res.status(500).json({ error: { message: err.message } });
  }
});

app.listen(PORT, () => {
  console.log(`FirstDrive running at http://localhost:${PORT}`);
});
