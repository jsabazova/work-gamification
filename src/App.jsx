import { useState, useRef, useCallback } from 'react'
import { useStore, LEVELS } from './store'
import Dashboard from './components/Dashboard'
import TaskList from './components/TaskList'
import BrainDump from './components/BrainDump'
import LevelUpModal from './components/LevelUpModal'
import XPPopups from './components/XPPopups'
import BottomNav from './components/BottomNav'
import Confetti from './components/Confetti'
import Onboarding from './components/Onboarding'

export default function App() {
  const [tab, setTab] = useState('home')
  const [xpPopups, setXpPopups] = useState([])
  const [levelUpData, setLevelUpData] = useState(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const store = useStore()
  const prevLevelRef = useRef(store.currentLevel.name)

  // First run: no name set
  if (!store.name) {
    return <Onboarding onDone={(name) => store.setName(name)} />
  }

  const handleCompleteTask = (id, eventY) => {
    const xpBefore = store.xp
    const xpGained = store.completeTask(id)
    if (!xpGained) return

    // XP popup
    const popupId = crypto.randomUUID()
    setXpPopups(prev => [...prev, { id: popupId, amount: xpGained, y: eventY ?? 300 }])
    setTimeout(() => setXpPopups(prev => prev.filter(p => p.id !== popupId)), 1200)

    // Level up check
    const newXP = xpBefore + xpGained
    const newLevel = LEVELS.reduce((acc, l) => newXP >= l.min ? l : acc, LEVELS[0])
    if (newLevel.name !== prevLevelRef.current) {
      prevLevelRef.current = newLevel.name
      setTimeout(() => {
        setLevelUpData(newLevel)
        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 3000)
      }, 400)
    }
  }

  return (
    <div className="flex flex-col h-full h-dvh bg-[#0B0F1A] relative overflow-hidden select-none">
      <div className="flex-1 overflow-hidden">
        {tab === 'home' && (
          <Dashboard
            store={store}
            onCompleteTask={handleCompleteTask}
            onGoToTasks={() => setTab('tasks')}
            onGoToAdd={() => setTab('add')}
          />
        )}
        {tab === 'tasks' && (
          <TaskList store={store} onCompleteTask={handleCompleteTask} />
        )}
        {tab === 'add' && (
          <BrainDump store={store} onDone={() => setTab('tasks')} />
        )}
      </div>

      <BottomNav tab={tab} onTabChange={setTab} pendingCount={store.pendingTasks.length} />
      <XPPopups popups={xpPopups} />
      {levelUpData && (
        <LevelUpModal level={levelUpData} onClose={() => setLevelUpData(null)} />
      )}
      {showConfetti && <Confetti />}
    </div>
  )
}
