export default function IdleOverlay() {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/10 backdrop-blur-[2px] transition-all duration-700">
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-white/80 px-8 py-6 shadow-lg backdrop-blur-sm">
        <span className="text-3xl">&#9201;</span>
        <p className="text-base font-light tracking-wide text-calm-700">
          System Idle &mdash; Timer Paused
        </p>
        <p className="text-xs text-calm-400">
          Come back to resume your session
        </p>
      </div>
    </div>
  )
}
