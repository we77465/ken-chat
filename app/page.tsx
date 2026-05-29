'use client'
import { useState } from 'react'

export default function Home() {
  const [step, setStep] = useState<'email' | 'code' | 'chat'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [token, setToken] = useState('')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<{ text: string; sent: boolean }[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const sendEmail = async () => {
    setLoading(true); setError('')
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })
    setLoading(false)
    if (res.ok) setStep('code')
    else setError('此 email 不允許登入')
  }

  const verifyCode = async () => {
    setLoading(true); setError('')
    const res = await fetch('/api/auth', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    })
    setLoading(false)
    if (res.ok) {
      const data = await res.json()
      setToken(data.token)
      setStep('chat')
    } else setError('驗證碼錯誤或已過期')
  }

  const sendMessage = async () => {
    if (!message.trim()) return
    const text = message
    setMessages(m => [...m, { text, sent: true }])
    setMessage('')
    const res = await fetch('/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ message: text }),
    })
    if (!res.ok) setError('訊息發送失敗')
  }

  return (
    <main className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {step === 'email' && (
          <div className="bg-gray-800 rounded-2xl p-8 shadow-xl">
            <h1 className="text-2xl font-bold mb-2">🦀 Ken&apos;s Chat</h1>
            <p className="text-gray-400 mb-6 text-sm">輸入你的 email 取得驗證碼</p>
            <input
              className="w-full bg-gray-700 rounded-lg px-4 py-3 mb-3 outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="your@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendEmail()}
            />
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            <button
              onClick={sendEmail}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 rounded-lg py-3 font-medium disabled:opacity-50"
            >
              {loading ? '發送中...' : '發送驗證碼'}
            </button>
          </div>
        )}

        {step === 'code' && (
          <div className="bg-gray-800 rounded-2xl p-8 shadow-xl">
            <h1 className="text-2xl font-bold mb-2">📧 驗證碼</h1>
            <p className="text-gray-400 mb-6 text-sm">驗證碼已發送至 {email}</p>
            <input
              className="w-full bg-gray-700 rounded-lg px-4 py-3 mb-3 outline-none focus:ring-2 focus:ring-blue-500 text-center text-2xl tracking-widest"
              placeholder="000000"
              value={code}
              onChange={e => setCode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && verifyCode()}
              maxLength={6}
            />
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            <button
              onClick={verifyCode}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 rounded-lg py-3 font-medium disabled:opacity-50"
            >
              {loading ? '驗證中...' : '確認登入'}
            </button>
            <button onClick={() => setStep('email')} className="w-full mt-2 text-gray-400 text-sm hover:text-white">
              ← 重新輸入 email
            </button>
          </div>
        )}

        {step === 'chat' && (
          <div className="bg-gray-800 rounded-2xl shadow-xl flex flex-col h-[600px]">
            <div className="p-4 border-b border-gray-700 flex items-center gap-2">
              <span className="text-xl">🦀</span>
              <span className="font-semibold">Claw</span>
              <span className="text-xs text-green-400 ml-auto">● 已連線</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className="bg-gray-700 rounded-2xl rounded-tl-sm px-4 py-2 text-sm max-w-xs">
                你好！訊息會直接傳到我的 Telegram。
              </div>
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.sent ? 'justify-end' : 'justify-start'}`}>
                  <div className={`rounded-2xl px-4 py-2 text-sm max-w-xs ${m.sent ? 'bg-blue-600 rounded-tr-sm' : 'bg-gray-700 rounded-tl-sm'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            {error && <p className="text-red-400 text-xs px-4">{error}</p>}
            <div className="p-4 border-t border-gray-700 flex gap-2">
              <input
                className="flex-1 bg-gray-700 rounded-full px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                placeholder="輸入訊息..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
              />
              <button
                onClick={sendMessage}
                className="bg-blue-600 hover:bg-blue-700 rounded-full w-10 h-10 flex items-center justify-center"
              >
                ↑
              </button>
            </div>
          </div>
        )}

      </div>
    </main>
  )
}
