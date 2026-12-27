export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  try {
    const { content } = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    if (typeof content !== 'string' || content.length > 20000)
      return res.status(400).json({ error: 'Text is missing or too long' })
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'qwen/qwen3.8-27b',
        temperature: 0.1,
        messages: [{ role: 'user', content }]
      })
    })
    const d = await r.json()
    if (!r.ok) throw new Error(d.error?.message || 'Groq request failed')
    res.status(200).json({ text: d.choices[0].message.content })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
}
