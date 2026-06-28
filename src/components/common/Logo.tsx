// BAIKAL AI Content Studio 브랜드 로고
interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'full' | 'mark' // full = 워드마크, mark = 아이콘만
  className?: string
}

const sizeMap = {
  sm: { mark: 24, fontSize: 'text-sm', gap: 'gap-2' },
  md: { mark: 32, fontSize: 'text-base', gap: 'gap-2.5' },
  lg: { mark: 40, fontSize: 'text-xl', gap: 'gap-3' },
}

export function Logo({ size = 'md', variant = 'full', className }: LogoProps) {
  const { mark, fontSize, gap } = sizeMap[size]

  return (
    <div
      className={`inline-flex items-center ${gap} ${className ?? ''}`}
      aria-label="BAIKAL AI"
    >
      {/* 심볼 마크: 파란 육각형 + B 이니셜 */}
      <svg
        width={mark}
        height={mark}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect width="40" height="40" rx="10" fill="#2563EB" />
        <path
          d="M13 11h8.5c2.485 0 4.5 2.015 4.5 4.5 0 1.23-.492 2.342-1.293 3.147C26.116 19.393 27 20.846 27 22.5 27 25.538 24.538 28 21.5 28H13V11zm3 3v4h5a2 2 0 000-4h-5zm0 7v4h5.5a2 2 0 000-4H16z"
          fill="white"
        />
      </svg>

      {variant === 'full' && (
        <div className="flex flex-col leading-tight">
          <span className={`font-bold tracking-tight text-slate-900 ${fontSize}`}>
            BAIKAL AI
          </span>
          <span className="text-[10px] font-medium tracking-widest text-slate-400 uppercase">
            Content Studio
          </span>
        </div>
      )}
    </div>
  )
}

// 로그인 페이지용 — 흰 배경 없이 텍스트 흰색
export function LogoWhite({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const { mark, fontSize, gap } = sizeMap[size]

  return (
    <div className={`inline-flex items-center ${gap}`} aria-label="BAIKAL AI">
      <svg
        width={mark}
        height={mark}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect width="40" height="40" rx="10" fill="white" fillOpacity="0.15" />
        <path
          d="M13 11h8.5c2.485 0 4.5 2.015 4.5 4.5 0 1.23-.492 2.342-1.293 3.147C26.116 19.393 27 20.846 27 22.5 27 25.538 24.538 28 21.5 28H13V11zm3 3v4h5a2 2 0 000-4h-5zm0 7v4h5.5a2 2 0 000-4H16z"
          fill="white"
        />
      </svg>
      <div className="flex flex-col leading-tight">
        <span className={`font-bold tracking-tight text-white ${fontSize}`}>
          BAIKAL AI
        </span>
        <span className="text-[10px] font-medium tracking-widest text-white/60 uppercase">
          Content Studio
        </span>
      </div>
    </div>
  )
}
