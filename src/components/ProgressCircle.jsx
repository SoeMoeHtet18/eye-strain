const SIZE = 280
const STROKE = 10
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const CENTER = SIZE / 2

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function ProgressCircle({ remaining, total, mode, status }) {
  const progress = total > 0 ? remaining / total : 0
  const offset = CIRCUMFERENCE * (1 - progress)

  const isWork = mode === 'work'
  const isActive = status === 'running'
  const accent = isWork ? 'stroke-calm-500' : 'stroke-sky-500'
  const track = isWork ? 'stroke-calm-200' : 'stroke-sky-200'
  const label = isWork ? 'Focusing' : 'Resting'

  return (
    <div className="relative flex items-center justify-center">
      <svg
        width={SIZE}
        height={SIZE}
        className="-rotate-90 drop-shadow-lg"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          className={track}
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          strokeLinecap="round"
          className={`${accent} transition-all duration-1000 ease-linear`}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
        {isActive && (
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS + 6}
            fill="none"
            strokeWidth={2}
            className={`${accent} glow-pulse`}
            strokeDasharray={CIRCUMFERENCE * 0.3}
            strokeDashoffset={CIRCUMFERENCE * 0.85}
            opacity={0.4}
          />
        )}
      </svg>

      <div className="absolute flex flex-col items-center">
        <span className={`text-5xl font-light tabular-nums tracking-tight ${isWork ? 'text-calm-800' : 'text-sky-800'}`}>
          {formatTime(remaining)}
        </span>
        <div className="mt-1 flex items-center gap-1.5">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              isActive
                ? isWork ? 'bg-calm-500' : 'bg-sky-500'
                : status === 'paused'
                  ? 'bg-amber-400'
                  : 'bg-gray-300'
            }`}
          />
          <span className={`text-sm font-medium tracking-wide uppercase ${isWork ? 'text-calm-600' : 'text-sky-600'}`}>
            {status === 'paused' ? 'Paused' : label}
          </span>
        </div>
      </div>
    </div>
  )
}
