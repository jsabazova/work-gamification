import { useState, useRef } from 'react'
import { PRIORITY } from '../store'

export default function TaskItem({ task, onComplete, onDelete, onUpdate, highlight }) {
  const [checked, setChecked] = useState(task.completed)
  const [bouncing, setBouncing] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const p = PRIORITY[task.priority]
  const checkRef = useRef(null)

  function handleCheck(e) {
    if (task.completed) return
    e.stopPropagation()
    setBouncing(true)
    setChecked(true)
    const y = e.currentTarget?.getBoundingClientRect?.()?.top ?? 300
    setTimeout(() => {
      onComplete(task.id, y)
      setBouncing(false)
    }, 350)
  }

  function handlePriorityChange(newPriority) {
    onUpdate(task.id, { priority: newPriority })
    setShowMenu(false)
  }

  if (checked && !task.completed) {
    // Completing animation state
    return (
      <div className={`flex items-center gap-3 p-4 rounded-2xl bg-[#141828] border border-emerald-500/30 opacity-60 transition-all duration-300 ${bouncing ? 'task-complete-anim' : ''}`}>
        <CheckMark checked />
        <span className="text-slate-400 line-through text-sm flex-1 truncate">{task.text}</span>
        <span className="text-emerald-500 text-xs font-bold">+{task.xpValue}</span>
      </div>
    )
  }

  if (task.completed) {
    return (
      <div className="flex items-center gap-3 p-3 rounded-xl bg-[#141828]/40 opacity-50">
        <CheckMark checked />
        <span className="text-slate-500 line-through text-sm flex-1 truncate">{task.text}</span>
        <button
          onClick={() => onDelete(task.id)}
          className="text-slate-700 text-lg active:text-red-400 transition-colors"
        >
          ×
        </button>
      </div>
    )
  }

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-2xl border transition-all duration-200 active:scale-[0.98] ${
        highlight
          ? 'bg-[#1E2640] border-amber-500/30 shadow-lg shadow-amber-500/5'
          : 'bg-[#141828] border-[#2A3354]'
      }`}
      style={{ borderLeftWidth: '3px', borderLeftColor: p.color }}
    >
      {/* Checkbox */}
      <button
        ref={checkRef}
        onClick={handleCheck}
        className={`flex-shrink-0 mt-0.5 ${bouncing ? 'check-bounce' : ''}`}
        aria-label="Complete task"
      >
        <CheckMark checked={false} color={p.color} />
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm leading-snug">{task.text}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-[10px] font-bold px-2 py-0.5 rounded-md transition-opacity active:opacity-60"
            style={{ color: p.color, background: p.bg }}
          >
            {p.short} · {p.label}
          </button>
          <span className="text-amber-500/60 text-[10px] font-medium">+{task.xpValue} XP</span>
        </div>

        {/* Priority picker (inline) */}
        {showMenu && (
          <div className="flex gap-1.5 mt-2 flex-wrap">
            {[1, 2, 3, 4].map(n => {
              const pp = PRIORITY[n]
              return (
                <button
                  key={n}
                  onClick={() => handlePriorityChange(n)}
                  className="text-[10px] font-bold px-2 py-1 rounded-lg border transition-all active:scale-95"
                  style={{
                    color: pp.color,
                    background: task.priority === n ? pp.bg : 'transparent',
                    borderColor: task.priority === n ? pp.color : '#2A3354',
                  }}
                >
                  {pp.short} {pp.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Delete */}
      <button
        onClick={() => onDelete(task.id)}
        className="flex-shrink-0 text-slate-700 text-xl leading-none active:text-red-400 transition-colors mt-0.5"
        aria-label="Delete task"
      >
        ×
      </button>
    </div>
  )
}

export function CheckMark({ checked, color = '#10b981' }) {
  return (
    <div
      className="w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300"
      style={{
        borderColor: checked ? '#10b981' : color,
        background: checked ? '#10b981' : 'transparent',
      }}
    >
      <svg viewBox="0 0 12 10" fill="none" className="w-3.5 h-3.5">
        <path
          d="M1 5L4.5 8.5L11 1"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`check-path ${checked ? 'checked' : ''}`}
        />
      </svg>
    </div>
  )
}
