export default function XPPopups({ popups }) {
  if (!popups.length) return null
  return (
    <>
      {popups.map(popup => (
        <div
          key={popup.id}
          className="xp-float fixed right-6 text-amber-400 font-black text-xl pointer-events-none z-50"
          style={{ top: popup.y - 20 }}
        >
          +{popup.amount} XP
        </div>
      ))}
    </>
  )
}
