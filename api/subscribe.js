// api/subscribe.js  — Vercel Serverless Function
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(204).end()

  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const { email } = req.body || {}
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: 'Invalid email' })
    }

    const r = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        email,
        listIds: [5],   // neue Liste "Waitlist Website"
        updateEnabled: true,
      }),
    })

    const data = await r.json().catch(() => ({}))
    if (!r.ok) {
      return res.status(r.status).json({ message: data.message || 'Brevo error' })
    }

    return res.status(200).json({ ok: true })
  } catch (e) {
    return res.status(500).json({ message: 'Server error' })
  }
}
