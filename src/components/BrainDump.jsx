import { useState, useRef, useEffect } from 'react'
import { PRIORITY } from '../store'

export default function BrainDump({ store, onDone }) {
  const [phase, setPhase] = useState('dump') // 'dump' | 'review'
  const [rawText, setRawText] = useState('')
  const [parsed, setParsed] = useState([]) // [{ text, priority, urgent, important }]
  const textareaRef = useRef(null)

  useEffect(() => {
    if (phase === 'dump') {
      setTimeout(() => textareaRef.current?.focus(), 100)
    }
  }, [phase])

  function parseText() {
    const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean)
    if (!lines.length) return

    const items = lines.map(text => {
      const lower = text.toLowerCase()
      const urgentWords = ['urgent', 'asap', 'today', 'eod', 'deadline', 'call', 'meeting', 'now', 'tonight', 'response needed', 'overdue']
      const importantWords = ['report', 'paper', 'analysis', 'model', 'deal', 'lp', 'investor', 'board', 'presentation', 'memo', 'review', 'ic', 'investment committee', 'diligence', 'dd', 'acquisition', 'offer', 'bid', 'nda', 'loi', 'valuation', 'underwriting', 'strategy']
      const isUrgent = urgentWords.some(w => lower.includes(w))
      const isImportant = importantWords.some(w => lower.includes(w))
      let priority = 2 // default Q2
      if (isUrgent && isImportant) priority = 1
      else if (!isUrgent && isImportant) priority = 2
      else if (isUrgent && !isImportant) priority = 3
      return { text, priority, urgent: isUrgent, important: isImportant }
    })

    setParsed(items)
    setPhase('review')
  }

  function setPriority(index, priority) {
    setParsed(prev => prev.map((item, i) => i === index ? { ...item, priority } : item))
  }

  function removeItem(index) {
    setParsed(prev => prev.filter((_, i) => i !== index))
  }

  // Save tasks with user-reviewed priorities
  function confirmAndSave() {
    if (!parsed.length) return
    store.addTasksWithPriorities(parsed.map(({ text, priority }) => ({ text, priority })))
    setRawText('')
    setParsed([])
    setPhase('dump')
    onDone()
  }

  if (phase === 'dump') {
    return (
      <div className="h-full flex flex-col px-5 pt-6 pb-4">
        <div className="mb-5">
          <h1 className="text-white text-xl font-bold">Brain Dump</h1>
          <p className="text-slate-500 text-sm mt-1">
            Type everything that's on your mind. One task per line.
          </p>
        </div>

        <div className="flex-1 flex flex-col">
          <textarea
            ref={textareaRef}
            value={rawText}
            onChange={e => setRawText(e.target.value)}
            placeholder={`Write up the IC memo for Deal A\nReview financials from broker — Deal B\nCall lawyer re: NDA today\nFinish underwriting model\nSend update email to LP investors\nReview lease agreements\n...`}
            className="flex-1 w-full bg-[#141828] border border-[#2A3354] rounded-2xl p-4 text-white text-sm leading-7 resize-none focus:outline-none focus:border-amber-500/50 placeholder-slate-700 transition-colors scrollable"
            autoCapitalize="sentences"
            autoCorrect="on"
            spellCheck
          />

          <div className="mt-4 flex gap-3">
            <button
              onClick={() => setRawText('')}
              className="flex-shrink-0 py-4 px-4 rounded-2xl bg-[#141828] border border-[#2A3354] text-slate-500 text-sm active:bg-[#1E2640] transition-colors"
            >
              Clear
            </button>
            <button
              onClick={parseText}
              disabled={!rawText.trim()}
              className="flex-1 py-4 rounded-2xl bg-amber-500 text-black font-bold text-base active:scale-[0.98] transition-all disabled:opacity-30 disabled:scale-100"
            >
              Parse {rawText.split('\n').filter(l => l.trim()).length > 0 && `${rawText.split('\n').filter(l => l.trim()).length} tasks`} →
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Review phase
  return (
    <div className="h-full flex flex-col">
      <div className="px-5 pt-6 pb-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-white text-xl font-bold">Review & Prioritize</h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Auto-sorted by urgency. Tap to adjust.
            </p>
          </div>
          <button onClick={() => setPhase('dump')} className="text-slate-500 text-sm active:text-slate-300">
            ← Edit
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="px-5 pb-3 flex gap-2 flex-wrap flex-shrink-0">
        {[1, 2, 3, 4].map(n => {
          const p = PRIORITY[n]
          return (
            <div key={n} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
              <span className="text-[10px] text-slate-500">{p.short} {p.label}</span>
            </div>
          )
        })}
      </div>

      <div className="flex-1 overflow-y-auto scrollable px-5 pb-4 space-y-2">
        {parsed.length === 0 && (
          <div className="text-center py-12 text-slate-600">All removed</div>
        )}
        {parsed.map((item, i) => {
          const p = PRIORITY[item.priority]
          return (
            <div
              key={i}
              className="bg-[#141828] rounded-2xl border border-[#2A3354] p-4"
              style={{ borderLeftWidth: '3px', borderLeftColor: p.color }}
            >
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <p className="text-white text-sm leading-snug">{item.text}</p>
                  {/* Priority selector */}
                  <div className="flex gap-1.5 mt-2.5 flex-wrap">
                    {[1, 2, 3, 4].map(n => {
                      const pp = PRIORITY[n]
                      const active = item.priority === n
                      return (
                        <button
                          key={n}
                          onClick={() => setPriority(i, n)}
                          className="text-[10px] font-bold px-2 py-1 rounded-lg border transition-all active:scale-95"
                          style={{
                            color: pp.color,
                            background: active ? pp.bg : 'transparent',
                            borderColor: active ? pp.color : '#2A3354',
                          }}
                        >
                          {pp.short} {pp.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <button
                  onClick={() => removeItem(i)}
                  className="text-slate-700 text-xl active:text-red-400 flex-shrink-0 transition-colors"
                >
                  ×
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="px-5 pb-4 flex-shrink-0 border-t border-[#2A3354] pt-4">
        <button
          onClick={confirmAndSave}
          disabled={parsed.length === 0}
          className="w-full py-4 rounded-2xl bg-amber-500 text-black font-bold text-base active:scale-[0.98] transition-all disabled:opacity-30"
        >
          Add {parsed.length} task{parsed.length !== 1 ? 's' : ''} to queue
        </button>
      </div>
    </div>
  )
}
