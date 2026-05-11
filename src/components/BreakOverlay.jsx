const RINGS = 6

export default function BreakOverlay({ remaining }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-calm-900/95 backdrop-blur-sm">
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="relative flex h-[80vmin] w-[80vmin] items-center justify-center">
          {Array.from({ length: RINGS }).map((_, i) => (
            <div
              key={i}
              className="tunnel-ring absolute rounded-full border"
              style={{
                width: '100%',
                height: '100%',
                animationDelay: `${i * 0.6}s`,
                borderColor: i % 2 === 0 ? 'rgba(134, 198, 173, 0.5)' : 'rgba(143, 196, 227, 0.4)',
                borderWidth: i % 2 === 0 ? '1.5px' : '1px',
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6">
        <span className="text-8xl font-thin tracking-wide text-white">
          {remaining}
        </span>
        <p className="text-center text-lg font-light tracking-wider text-calm-200">
          Look into the distance &middot; Let your eyes relax
        </p>
      </div>

      <div className="absolute bottom-12 flex items-center gap-3">
        <svg
          viewBox="0 0 24 24"
          className="blink-icon h-5 w-5 text-calm-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        <span className="text-sm font-light tracking-widest text-calm-300 uppercase">
          Blink
        </span>
      </div>
    </div>
  )
}
