import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'deal-crusher-v1'

export const LEVELS = [
  { name: 'Summer Intern', min: 0, emoji: '🎓', color: '#94a3b8' },
  { name: 'Analyst', min: 300, emoji: '📊', color: '#60a5fa' },
  { name: 'Associate', min: 800, emoji: '💼', color: '#a78bfa' },
  { name: 'VP', min: 2000, emoji: '⚡', color: '#f59e0b' },
  { name: 'Director', min: 4000, emoji: '🏆', color: '#f97316' },
  { name: 'Managing Director', min: 7000, emoji: '🔥', color: '#ef4444' },
  { name: 'Partner', min: 11000, emoji: '👑', color: '#eab308' },
]

export const PRIORITY = {
  1: { label: 'Critical', short: '🔴', color: '#ef4444', bg: 'rgba(239,68,68,0.12)', desc: 'Urgent & Important — do today', xpMult: 1.5 },
  2: { label: 'Strategic', short: '🟡', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', desc: 'Important — block time for this', xpMult: 1.0 },
  3: { label: 'Quick Hit', short: '🔵', color: '#60a5fa', bg: 'rgba(96,165,250,0.12)', desc: 'Urgent but small — handle fast', xpMult: 0.75 },
  4: { label: 'Backlog', short: '⬜', color: '#6b7280', bg: 'rgba(107,114,128,0.1)', desc: 'Can wait', xpMult: 0.5 },
}

const URGENT_WORDS = ['urgent', 'asap', 'today', 'eod', 'eow', 'deadline', 'call', 'meeting', 'immediately', 'now', 'tonight', 'this morning', 'this afternoon', 'response needed', 'awaiting', 'overdue']
const IMPORTANT_WORDS = ['report', 'paper', 'analysis', 'model', 'financial model', 'deal', 'lp', 'investor', 'board', 'presentation', 'memo', 'review', 'ic', 'investment committee', 'diligence', 'dd', 'acquisition', 'offer', 'bid', 'nda', 'loi', 'term sheet', 'valuation', 'underwriting', 'strategy', 'proposal']

function detectPriority(text) {
  const lower = text.toLowerCase()
  const isUrgent = URGENT_WORDS.some(w => lower.includes(w))
  const isImportant = IMPORTANT_WORDS.some(w => lower.includes(w))
  if (isUrgent && isImportant) return { urgent: true, important: true, priority: 1 }
  if (!isUrgent && isImportant) return { urgent: false, important: true, priority: 2 }
  if (isUrgent && !isImportant) return { urgent: true, important: false, priority: 3 }
  // Default to Q2 — work tasks are generally important
  return { urgent: false, important: true, priority: 2 }
}

function calcXP(priority) {
  return Math.round(100 * PRIORITY[priority].xpMult)
}

const DEFAULT_STATE = {
  tasks: [],
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  totalCompleted: 0,
  name: '',
}

export function useStore() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? { ...DEFAULT_STATE, ...JSON.parse(saved) } : DEFAULT_STATE
    } catch {
      return DEFAULT_STATE
    }
  })

  // Persist to localStorage on every state change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage full — silently ignore
    }
  }, [state])

  // Update streak on load
  useEffect(() => {
    const today = new Date().toDateString()
    if (state.lastActiveDate === today) return
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const wasYesterday = state.lastActiveDate === yesterday.toDateString()
    setState(s => ({
      ...s,
      streak: wasYesterday ? s.streak : 0,
      lastActiveDate: today,
    }))
  }, []) // eslint-disable-line

  const addTasks = useCallback((rawTexts) => {
    const newTasks = rawTexts
      .map(t => t.trim())
      .filter(t => t.length > 0)
      .map(text => {
        const { urgent, important, priority } = detectPriority(text)
        return {
          id: crypto.randomUUID(),
          text,
          priority,
          urgent,
          important,
          completed: false,
          createdAt: Date.now(),
          completedAt: null,
          xpValue: calcXP(priority),
        }
      })
    setState(s => ({ ...s, tasks: [...s.tasks, ...newTasks] }))
    return newTasks
  }, [])

  // Add tasks with explicit priorities (from brain dump review)
  const addTasksWithPriorities = useCallback((items) => {
    const newTasks = items
      .filter(item => item.text.trim().length > 0)
      .map(({ text, priority }) => ({
        id: crypto.randomUUID(),
        text: text.trim(),
        priority,
        urgent: priority === 1 || priority === 3,
        important: priority === 1 || priority === 2,
        completed: false,
        createdAt: Date.now(),
        completedAt: null,
        xpValue: calcXP(priority),
      }))
    setState(s => ({ ...s, tasks: [...s.tasks, ...newTasks] }))
    return newTasks
  }, [])

  const completeTask = useCallback((id) => {
    let xpGained = 0
    setState(s => {
      const task = s.tasks.find(t => t.id === id)
      if (!task || task.completed) return s
      xpGained = task.xpValue
      const today = new Date().toDateString()
      const wasToday = s.lastActiveDate === today
      return {
        ...s,
        tasks: s.tasks.map(t => t.id === id ? { ...t, completed: true, completedAt: Date.now() } : t),
        xp: s.xp + xpGained,
        totalCompleted: s.totalCompleted + 1,
        lastActiveDate: today,
        streak: wasToday ? s.streak : s.streak + 1,
      }
    })
    return xpGained
  }, [])

  const uncompleteTask = useCallback((id) => {
    setState(s => {
      const task = s.tasks.find(t => t.id === id)
      if (!task || !task.completed) return s
      return {
        ...s,
        tasks: s.tasks.map(t => t.id === id ? { ...t, completed: false, completedAt: null } : t),
        xp: Math.max(0, s.xp - task.xpValue),
        totalCompleted: Math.max(0, s.totalCompleted - 1),
      }
    })
  }, [])

  const deleteTask = useCallback((id) => {
    setState(s => ({ ...s, tasks: s.tasks.filter(t => t.id !== id) }))
  }, [])

  const updateTask = useCallback((id, updates) => {
    setState(s => ({
      ...s,
      tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates, xpValue: calcXP(updates.priority ?? t.priority) } : t),
    }))
  }, [])

  const clearCompleted = useCallback(() => {
    setState(s => ({ ...s, tasks: s.tasks.filter(t => !t.completed) }))
  }, [])

  // Derived state
  const currentLevel = LEVELS.reduce((acc, l) => state.xp >= l.min ? l : acc, LEVELS[0])
  const nextLevel = LEVELS.find(l => l.min > state.xp) ?? null
  const xpProgress = nextLevel
    ? ((state.xp - currentLevel.min) / (nextLevel.min - currentLevel.min)) * 100
    : 100
  const xpToNext = nextLevel ? nextLevel.min - state.xp : 0

  const pendingTasks = state.tasks
    .filter(t => !t.completed)
    .sort((a, b) => a.priority - b.priority || a.createdAt - b.createdAt)

  const completedTasks = state.tasks
    .filter(t => t.completed)
    .sort((a, b) => b.completedAt - a.completedAt)

  const todayCompleted = completedTasks.filter(t =>
    new Date(t.completedAt).toDateString() === new Date().toDateString()
  ).length

  const totalTasks = state.tasks.length
  const bossHP = totalTasks === 0 ? 0 : (pendingTasks.length / totalTasks) * 100

  return {
    // State
    tasks: state.tasks,
    pendingTasks,
    completedTasks,
    xp: state.xp,
    streak: state.streak,
    totalCompleted: state.totalCompleted,
    todayCompleted,
    totalTasks,
    bossHP,
    // Level
    currentLevel,
    nextLevel,
    xpProgress,
    xpToNext,
    // Actions
    addTasks,
    completeTask,
    uncompleteTask,
    deleteTask,
    updateTask,
    clearCompleted,
  addTasksWithPriorities,
  name: state.name ?? '',
  setName: (name) => setState(s => ({ ...s, name })),
  }
}
