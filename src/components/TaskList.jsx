import { useState } from 'react'
import { PRIORITY } from '../store'
import TaskItem from './TaskItem'

const FILTERS = ['all', '1', '2', '3', '4', 'done']
const FILTER_LABELS = { all: 'All', 1: '🔴 Critical', 2: '🟡 Strategic', 3: '🔵 Quick Hit', 4: '⬜ Backlog', done: '✅ Done' }

export default function TaskList({ store, onCompleteTask }) {
  const [filter, setFilter] = useState('all')

  const { pendingTasks, completedTasks } = store

  const visible = filter === 'done'
    ? completedTasks
    : filter === 'all'
      ? pendingTasks
      : pendingTasks.filter(t => String(t.priority) === filter)

  const grouped = filter === 'all'
    ? groupByPriority(pendingTasks)
    : null

  return (
    <div className="h-full flex flex-col">
      {/* Filter bar */}
      <div className="px-4 pt-5 pb-3 flex-shrink-0">
        <h1 className="text-white font-bold text-lg mb-3">Tasks</h1>
        <div className="flex gap-2 overflow-x-auto scrollable pb-1" style={{ scrollbarWidth: 'none' }}>
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all active:scale-95 ${
                filter === f
                  ? 'bg-amber-500 text-black border-amber-500'
                  : 'bg-[#141828] text-slate-400 border-[#2A3354]'
              }`}
            >
              {FILTER_LABELS[f]}
              {f !== 'done' && f !== 'all' && (
                <span className="ml-1 opacity-60">
                  {pendingTasks.filter(t => String(t.priority) === f).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-y-auto scrollable px-4 pb-4">
        {visible.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 text-center">
            <p className="text-4xl mb-2">{filter === 'done' ? '🏆' : '✨'}</p>
            <p className="text-slate-500 text-sm">
              {filter === 'done' ? 'Nothing completed yet' : 'No tasks here'}
            </p>
          </div>
        )}

        {/* Grouped view (all filter) */}
        {grouped && Object.keys(grouped).map(priority => {
          const tasks = grouped[priority]
          if (!tasks.length) return null
          const p = PRIORITY[priority]
          return (
            <div key={priority} className="mb-5">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                <p className="text-xs font-bold uppercase tracking-wide" style={{ color: p.color }}>
                  {p.label} · {p.desc}
                </p>
                <span className="text-slate-600 text-xs ml-auto">{tasks.length}</span>
              </div>
              <div className="space-y-2">
                {tasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onComplete={onCompleteTask}
                    onDelete={store.deleteTask}
                    onUpdate={store.updateTask}
                  />
                ))}
              </div>
            </div>
          )
        })}

        {/* Flat view (filtered) */}
        {!grouped && (
          <div className="space-y-2">
            {visible.map(task => (
              <TaskItem
                key={task.id}
                task={task}
                onComplete={onCompleteTask}
                onDelete={store.deleteTask}
                onUpdate={store.updateTask}
              />
            ))}
          </div>
        )}

        {/* Clear completed */}
        {filter === 'done' && completedTasks.length > 0 && (
          <button
            onClick={store.clearCompleted}
            className="w-full mt-4 py-3 rounded-2xl bg-[#141828] border border-[#2A3354] text-slate-500 text-sm active:bg-[#1E2640] transition-colors"
          >
            Clear all completed
          </button>
        )}
      </div>
    </div>
  )
}

function groupByPriority(tasks) {
  return {
    1: tasks.filter(t => t.priority === 1),
    2: tasks.filter(t => t.priority === 2),
    3: tasks.filter(t => t.priority === 3),
    4: tasks.filter(t => t.priority === 4),
  }
}
