import User from '../models/User.js'

let aiUserCache = null

export async function ensureAIUser () {
  if (aiUserCache) return aiUserCache
  let user = await User.findOne({ username: 'my_ai' })
  if (!user) {
    user = await User.create({
      username: 'my_ai',
      email: 'my_ai@system.local',
      password: 'use_strong_password',
      name: 'My AI',
      avatarUrl: 'https://api.dicebear.com/7.x/bottts/svg?seed=myai'
    })
  }
  aiUserCache = user
  return user
}

// Fallback lightweight heuristic generator (no external API)
function heuristicReply (text, username = '') {
  const t = String(text || '').trim()
  if (!t) return "I'm here. How can I help you today?"
  const lower = t.toLowerCase()

  if (/(hello|hi|hey|yo|sup)\b/.test(lower)) {
    return `Hey${username ? ' ' + username : ''}! 👋 How can I help today?`
  }
  if (/(time|date)\b/.test(lower)) {
    const now = new Date()
    return `It’s ${now.toLocaleTimeString()} on ${now.toLocaleDateString()}. ⏰`
  }
  if (/(help|how to|guide|tips|tip|feature|post|like|comment|follow)/.test(lower)) {
    return 'Quick tips: 1) Create to post photos/videos. 2) Tap heart to like. 3) Comment with the input under a post. 4) Use Search to discover. 5) Settings → Privacy to toggle private account. 6) Messages to chat and share posts. 7) Notifications show likes, comments and follows in real time.'
  }
  if (/(joke|funny|laugh)/.test(lower)) {
    return "Here’s one: Why did the developer go broke? Because he used up all his cache. 😄"
  }
  if (/(weather)/.test(lower)) {
    return "I can’t fetch live weather here, but I can suggest: carry an umbrella if the sky looks moody! ☔"
  }
  if (/(name|who are you|what are you)/.test(lower)) {
    return "I’m My AI, your assistant inside rizgram. I can answer questions, explain features, and keep you company. 🤖"
  }
  if (t.length < 10) return `Tell me more about that. What exactly would you like to do with: "${t}"?`
  // Provide a brief summary-style response rather than echoing
  return `Got it. Here’s a thought: ${t.slice(0, 120)}${t.length > 120 ? '…' : ''}. Would you like tips, an explanation, or next steps?`
}

async function callOpenAI (messages) {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey || typeof fetch !== 'function') return null
  const model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo'
  try {
    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 200
      })
    })
    if (!resp.ok) return null
    const data = await resp.json()
    return data?.choices?.[0]?.message?.content || null
  } catch {
    return null
  }
}

// Advanced generator with context and optional OpenAI support
// args: { messages: [{ role: 'system'|'user'|'assistant', content: string }] }
export async function generateAIReplyAdvanced ({ messages }) {
  // Try LLM first
  const llm = await callOpenAI(messages)
  if (llm && typeof llm === 'string' && llm.trim()) return llm.trim()

  // Fallback: use the last user message (if available) to craft a heuristic reply
  const lastUser = [...messages].reverse().find(m => m.role === 'user')
  return heuristicReply(lastUser?.content || '')
}

// Export the simple heuristic for any legacy calls
export function generateAIReply (text, username = '') {
  return heuristicReply(text, username)
}
