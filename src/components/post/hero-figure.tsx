interface HeroFigureProps {
  readonly label: string
  readonly lines: readonly [string, string]
  readonly poet: string
}

export function HeroFigure({ label, lines, poet }: HeroFigureProps) {
  return (
    <svg
      viewBox="0 0 800 640"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
      className="block size-full"
    >
      <rect width="800" height="640" className="fill-teal-deep" />
      <circle cx="150" cy="215" r="64" fillOpacity="0.16" className="fill-gold" />
      <circle cx="150" cy="215" r="22" className="fill-gold" />
      <polygon
        points="0,380 110,325 210,372 330,310 450,368 560,322 680,372 800,334 800,430 0,430"
        className="fill-teal-night"
      />
      <rect y="430" width="800" height="120" className="fill-teal" />
      <path
        d="M0 462H800M0 492H800M0 522H800"
        strokeWidth="2"
        strokeOpacity="0.7"
        className="fill-none stroke-teal-deep"
      />
      <polygon
        points="0,540 170,516 340,546 540,520 800,552 800,640 0,640"
        className="fill-teal-abyss"
      />
      <circle cx="232" cy="494" r="6" className="fill-paper" />
      <rect x="228" y="501" width="8" height="26" className="fill-paper" />
      <path d="M246 496V529" strokeWidth="2" className="fill-none stroke-gold" />
      <g direction="rtl" textAnchor="start" className="fill-paper font-display font-bold">
        <text x="740" y="112" fontSize="42">
          {lines[0]}
        </text>
        <text x="740" y="170" fontSize="42">
          {lines[1]}
        </text>
      </g>
      <path d="M740 204H672" strokeWidth="2" className="fill-none stroke-gold" />
      <text
        x="740"
        y="248"
        fontSize="32"
        direction="rtl"
        className="fill-gold font-display font-bold"
      >
        {poet}
      </text>
    </svg>
  )
}
