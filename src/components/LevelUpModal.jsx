import { useEffect } from 'react'

export default function LevelUpModal({ level, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="level-burst text-center px-8 py-10 rounded-3xl bg-[#141828] border border-amber-500/40 shadow-2xl shadow-amber-500/20 mx-6 w-full max-w-sm">
        <div className="text-7xl mb-4">{level.emoji}</div>
        <p className="text-amber-400 font-black text-2xl mb-1">LEVEL UP!</p>
        <p className="text-white font-bold text-3xl mb-3">{level.name}</p>
        <p className="text-slate-400 text-sm">
          You've earned the title of <span className="text-white font-semibold">{level.name}</span>.
          Keep crushing it.
        </p>
        <button
          onClick={onClose}
          className="mt-6 px-8 py-3 rounded-2xl bg-amber-500 text-black font-bold active:scale-95 transition-transform"
        >
          Let's go!
        </button>
      </div>
    </div>
  )
}
