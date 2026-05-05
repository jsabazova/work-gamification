import { useState } from 'react'
import { PRIORITY } from '../store'
import TaskItem from './TaskItem'

function getGreeting(name) {
  const h = new Date().getHours()
  const first = name.split(' ')[0]
  if (h < 12) return `Morning, ${first}`
  if (h < 17) return `Afternoon, ${first}`
  if (h < 21) return `Evening, ${first}`
  return `Still at it, ${first}`
}

export default function Dashboard({ store, onCompleteTask, onGoToTasks, onGoToAdd }) {
  const [focusMode, setFocusMode] = useState(false)
  const {
    pendingTasks, completedTasks, xp, streak, todayCompleted,
    totalCompleted, totalTasks, bossHP, currentLevel, nextLevel,
    xpProgress, xpToNext, name,
  } = store

  const topTask = pendingTasks[0] ?? null
  const allDone = totalTasks > 0 && pendingTasks.length === 0

  if (focusMode && topTask) {
    return (
      <FocusMode
        task={topTask}
        onComplete={(id, y) => { onCompleteTask(id, y) }}
        onExit={() => setFocusMode(false)}
        pendingCount={pendingTasks.length}
        todayCompleted={todayCompleted}
      />
    )
  }

  return (
    <div className="h-full flex flex-col scrollable overflow-y-auto">
      <div className="px-5 pt-6 pb-4 space-y-5">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-slate-500 text-sm">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </p>
            <h1 className="text-white text-xl font-bold mt-0.5">{name ? getGreeting(name) : 'Deal Crusher'}</h1>
          </div>
          {streak > 0 && (
            <div className="flex items-center gap-1.5 bg-[#1E2640] rounded-xl px-3 py-2">
              <span className="text-lg">🔥</span>
              <div>
                <p className="text-white font-bold text-sm leading-none">{streak}</p>
                <p className="text-slate-500 text-[10px]">day streak</p>
              </div>
            </div>
          )}
        </div>

        {/* Level + XP */}
        <div className="bg-[#141828] rounded-2xl p-4 border border-[#2A3354]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{currentLevel.emoji}</span>
              <div>
                <p className="text-white font-bold">{currentLevel.name}</p>
                <p className="text-slate-500 text-xs">{xp.toLocaleString()} Deal Points</p>
              </div>
            </div>
            {nextLevel && (
              <div className="text-right">
                <p className="text-amber-400 text-xs font-medium">{xpToNext} XP to go</p>
                <p className="text-slate-600 text-[10px]">→ {nextLevel.emoji} {nextLevel.name}</p>
              </div>
            )}
            {!nextLevel && (
              <span className="text-amber-400 text-xs font-medium">MAX LEVEL 👑</span>
            )}
          </div>
          <div className="w-full h-2.5 bg-[#0B0F1A] rounded-full overflow-hidden">
            <div
              className="xp-bar-fill h-full rounded-full transition-all duration-700 ease-out"
              style={{ width: `${Math.min(100, xpProgress)}%` }}
            />
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Today" value={todayCompleted} emoji="✅" />
          <StatCard label="Total" value={totalCompleted} emoji="💪" />
          <StatCard label="Left" value={pendingTasks.length} emoji="📋" accent={pendingTasks.length > 0} />
        </div>

        {/* Boss HP / Workload meter */}
        {totalTasks > 0 && (
          <div className="bg-[#141828] rounded-2xl p-4 border border-[#2A3354]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg">🐉</span>
                <p className="text-white font-semibold text-sm">Workload Monster</p>
              </div>
              <p className="text-slate-400 text-xs">
                {pendingTasks.length}/{totalTasks} remaining
              </p>
            </div>
            <div className="w-full h-3 bg-[#0B0F1A] rounded-full overflow-hidden">
              <div
                className="boss-bar h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${bossHP}%` }}
              />
            </div>
            {allDone && (
              <p className="text-emerald-400 text-xs font-medium mt-2 text-center">
                Monster defeated! All tasks complete 🎉
              </p>
            )}
          </div>
        )}

        {/* Focus mode or empty state */}
        {pendingTasks.length === 0 && totalTasks === 0 && (
          <EmptyState onAdd={onGoToAdd} />
        )}

        {/* Next up */}
        {topTask && !focusMode && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-white font-semibold">Next Up</h2>
              <button
                onClick={() => setFocusMode(true)}
                className="flex items-center gap-1.5 bg-amber-500/10 text-amber-400 text-xs font-medium px-3 py-1.5 rounded-full border border-amber-500/20 active:scale-95 transition-transform"
              >
                <span>⚡</span> Focus Mode
              </button>
            </div>
            <TaskItem
              task={topTask}
              onComplete={onCompleteTask}
              onDelete={store.deleteTask}
              onUpdate={store.updateTask}
              highlight
            />
          </div>
        )}

        {/* Remaining tasks preview */}
        {pendingTasks.length > 1 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-white font-semibold">Queue</h2>
              <button onClick={onGoToTasks} className="text-amber-400 text-xs font-medium">
                See all →
              </button>
            </div>
            <div className="space-y-2">
              {pendingTasks.slice(1, 4).map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onComplete={onCompleteTask}
                  onDelete={store.deleteTask}
                  onUpdate={store.updateTask}
                />
              ))}
            </div>
            {pendingTasks.length > 4 && (
              <button
                onClick={onGoToTasks}
                className="w-full mt-2 text-slate-500 text-sm text-center py-2 active:text-slate-300"
              >
                + {pendingTasks.length - 4} more tasks
              </button>
            )}
          </div>
        )}

        {/* Recently completed */}
        {completedTasks.length > 0 && (
          <div className="pb-4">
            <h2 className="text-slate-500 font-medium text-sm mb-2">Recently Crushed</h2>
            <div className="space-y-1.5">
              {completedTasks.slice(0, 3).map(task => (
                <div key={task.id} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#141828]/50">
                  <span className="text-emerald-500 text-sm">✓</span>
                  <span className="text-slate-500 text-sm line-through truncate flex-1">{task.text}</span>
                  <span className="text-emerald-600 text-xs font-medium">+{task.xpValue}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

function StatCard({ label, value, emoji, accent }) {
  return (
    <div className="bg-[#141828] rounded-2xl p-3 border border-[#2A3354] text-center">
      <p className="text-lg">{emoji}</p>
      <p className={`text-xl font-bold ${accent ? 'text-amber-400' : 'text-white'}`}>{value}</p>
      <p className="text-slate-600 text-[10px] mt-0.5">{label}</p>
    </div>
  )
}

function EmptyState({ onAdd }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <p className="text-5xl mb-4">🏆</p>
      <p className="text-white font-bold text-lg">Clear mind, clear desk</p>
      <p className="text-slate-500 text-sm mt-1 mb-6">Brain dump everything that's weighing on you.</p>
      <button
        onClick={onAdd}
        className="bg-amber-500 text-black font-bold px-6 py-3 rounded-2xl active:scale-95 transition-transform"
      >
        Start Brain Dump
      </button>
    </div>
  )
}

function FocusMode({ task, onComplete, onExit, pendingCount, todayCompleted }) {
  const p = PRIORITY[task.priority]
  const [bouncing, setBouncing] = useState(false)

  function handleComplete(e) {
    setBouncing(true)
    const y = e.clientY ?? 300
    setTimeout(() => {
      onComplete(task.id, y)
      onExit()
    }, 200)
  }

  return (
    <div className="h-full flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button onClick={onExit} className="text-slate-500 text-sm active:text-slate-300">
            ← All tasks
          </button>
          <div className="text-center">
            <p className="text-slate-500 text-xs">{pendingCount} left · {todayCompleted} done today</p>
          </div>
          <div className="w-16" />
        </div>

        {/* Focus card */}
        <div
          className={`focus-pulse bg-[#141828] rounded-3xl p-8 border-2 mb-8 ${bouncing ? 'task-complete-anim' : ''}`}
          style={{ borderColor: p.color }}
        >
          <div className="flex items-center gap-2 mb-5">
            <span className="text-xs font-bold px-2 py-1 rounded-lg" style={{ color: p.color, background: p.bg }}>
              {p.short} · {p.label}
            </span>
            <span className="text-amber-400 text-xs font-bold ml-auto">+{task.xpValue} XP</span>
          </div>
          <p className="text-white text-xl font-semibold leading-snug">{task.text}</p>
        </div>

        {/* Big complete button */}
        <button
          onClick={handleComplete}
          className="w-full py-5 rounded-3xl bg-emerald-500 text-black font-bold text-lg active:scale-95 transition-transform shadow-lg shadow-emerald-500/25"
        >
          DONE ✓
        </button>

        <p className="text-slate-600 text-xs text-center mt-4">
          Focus on this one thing. Nothing else matters right now.
        </p>
      </div>
    </div>
  )
}
