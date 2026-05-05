import { useState } from 'react'

export default function Onboarding({ onDone }) {
  const [name, setName] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onDone(trimmed)
  }

  return (
    <div className="h-full h-dvh bg-[#0B0F1A] flex flex-col items-center justify-center px-8">
      <div className="w-full max-w-sm text-center slide-in-up">
        <p className="text-6xl mb-6">🏆</p>
        <h1 className="text-white text-2xl font-black mb-2">Deal Crusher</h1>
        <p className="text-slate-500 text-sm mb-10 leading-relaxed">
          Turn your overwhelming task list into a game you actually win.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-left">
            <label className="text-slate-400 text-sm mb-2 block">What's your name?</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Joshua"
              autoFocus
              autoCapitalize="words"
              className="w-full bg-[#141828] border border-[#2A3354] rounded-2xl px-5 py-4 text-white text-base focus:outline-none focus:border-amber-500/50 placeholder-slate-700 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full py-4 rounded-2xl bg-amber-500 text-black font-black text-base active:scale-[0.98] transition-all disabled:opacity-30"
          >
            Let's crush it →
          </button>
        </form>

        <p className="text-slate-700 text-xs mt-8">
          All data stays on your device. No account needed.
        </p>
      </div>
    </div>
  )
}
