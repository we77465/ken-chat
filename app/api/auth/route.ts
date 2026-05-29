import { NextRequest, NextResponse } from 'next/server'

const ALLOWED_EMAIL = 'kenandme87@gmail.com'
const codes: Record<string, { code: string; expires: number }> = {}

export async function POST(req: NextRequest) {
  const { email } = await req.json()

  if (email !== ALLOWED_EMAIL) {
    return NextResponse.json({ error: 'Unauthorized email' }, { status: 403 })
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString()
  codes[email] = { code, expires: Date.now() + 10 * 60 * 1000 } // 10分鐘有效

  const RESEND_API_KEY = process.env.RESEND_API_KEY!

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'onboarding@resend.dev',
      to: email,
      subject: 'Your login code',
      text: `Your login code is: ${code}\n\nExpires in 10 minutes.`,
    }),
  })

  if (!res.ok) {
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

export async function PUT(req: NextRequest) {
  const { email, code } = await req.json()
  const record = codes[email]

  if (!record || record.code !== code || Date.now() > record.expires) {
    return NextResponse.json({ error: 'Invalid or expired code' }, { status: 401 })
  }

  delete codes[email]
  return NextResponse.json({ ok: true, token: Buffer.from(email + ':' + Date.now()).toString('base64') })
}
