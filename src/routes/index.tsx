import { createFileRoute, Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({ component: App })

// SVG Mini game preview components
function WordlePreview() {
  const tiles = [
    { color: '#22c55e', letter: 'W' },
    { color: '#52525b', letter: 'O' },
    { color: '#f59e0b', letter: 'R' },
    { color: '#22c55e', letter: 'D' },
    { color: '#52525b', letter: 'S' },
  ]
  return (
    <svg width="130" height="32" viewBox="0 0 130 32" fill="none">
      {tiles.map((tile, i) => (
        <g key={i}>
          <rect
            x={i * 26}
            y="0"
            width="24"
            height="32"
            rx="4"
            fill={tile.color}
          />
          <text
            x={i * 26 + 12}
            y="22"
            textAnchor="middle"
            fill="white"
            fontSize="14"
            fontWeight="bold"
            fontFamily="inherit"
          >
            {tile.letter}
          </text>
        </g>
      ))}
    </svg>
  )
}

function SpellingBeePreview() {
  const outerLetters = ['B', 'C', 'D', 'E', 'F', 'G']
  const centerX = 50
  const centerY = 50
  const radius = 32

  return (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none">
      {/* Outer letters */}
      {outerLetters.map((letter, i) => {
        const angle = (i * 60 - 90) * (Math.PI / 180)
        const x = centerX + Math.cos(angle) * radius
        const y = centerY + Math.sin(angle) * radius
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="12" className="fill-muted" />
            <text
              x={x}
              y={y + 4}
              textAnchor="middle"
              className="fill-muted-foreground"
              fontSize="10"
              fontWeight="600"
              fontFamily="inherit"
            >
              {letter}
            </text>
          </g>
        )
      })}
      {/* Center letter */}
      <circle cx={centerX} cy={centerY} r="16" className="fill-primary" />
      <text
        x={centerX}
        y={centerY + 5}
        textAnchor="middle"
        className="fill-primary-foreground"
        fontSize="14"
        fontWeight="bold"
        fontFamily="inherit"
      >
        A
      </text>
    </svg>
  )
}

function ConnectionsPreview() {
  const colors = [
    '#22c55e',
    '#3f3f46',
    '#f59e0b',
    '#3f3f46',
    '#3f3f46',
    '#0ea5e9',
    '#3f3f46',
    '#f43f5e',
    '#f59e0b',
    '#3f3f46',
    '#22c55e',
    '#0ea5e9',
    '#3f3f46',
    '#f43f5e',
    '#3f3f46',
    '#3f3f46',
  ]
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" fill="none">
      {colors.map((color, i) => {
        const row = Math.floor(i / 4)
        const col = i % 4
        const size = 22
        const gap = 2
        return (
          <rect
            key={i}
            x={col * (size + gap) + gap}
            y={row * (size + gap) + gap}
            width={size}
            height={size}
            rx="4"
            fill={color}
            opacity={color === '#3f3f46' ? 0.5 : 0.85}
          />
        )
      })}
    </svg>
  )
}

const games = [
  {
    name: 'Wordle',
    tagline: 'Guess the word',
    description:
      'You have 6 tries to guess a 5-letter word. After each guess, the color of the tiles will change to show how close you are.',
    route: '/wordle',
    preview: WordlePreview,
    accent: 'emerald',
  },
  {
    name: 'Spelling Bee',
    tagline: 'How many words can you make?',
    description:
      'Create words using letters from the hive. Every word must include the center letter. Letters can be used more than once.',
    route: '/spelling-bee',
    preview: SpellingBeePreview,
    accent: 'violet',
  },
  {
    name: 'Connections',
    tagline: 'Group the words',
    description:
      'Find groups of four items that share something in common. Select four items and tap submit to check if your guess is correct.',
    route: '/connections',
    preview: ConnectionsPreview,
    accent: 'sky',
  },
]

function App() {
  return (
    <div className="min-h-screen bg-background relative">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-10 left-10 size-48 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 size-64 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 px-4 sm:px-6 py-8 sm:py-12">
        <div className="max-w-5xl mx-auto space-y-8 sm:space-y-12">
          {/* Header */}
          <header className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
              <span className="size-1.5 rounded-full bg-primary animate-pulse" />
              Daily Word Games
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              <span className="text-foreground">Word</span>
              <span className="text-primary">play</span>
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Sharpen your mind with elegant word puzzles
            </p>
          </header>

          {/* Game Cards */}
          <div className="grid grid-cols-1 gap-6 sm:gap-8">
            {games.map((game, index) => {
              const Preview = game.preview
              return (
                <Link key={game.name} to={game.route} className="block group">
                  <article
                    className={cn(
                      'relative overflow-hidden rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm',
                    )}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="p-6 sm:p-8 space-y-6">
                      {/* Preview and Title Row */}
                      <div className="flex items-center gap-6">
                        <div
                          className={cn(
                            'shrink-0 w-24 h-24 sm:w-28 sm:h-28',
                            'p-4 sm:p-6 rounded-xl bg-muted/50',
                            'flex items-center justify-center',
                          )}
                        >
                          <Preview />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-primary uppercase tracking-wider mb-1">
                            {game.tagline}
                          </p>
                          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                            {game.name}
                          </h2>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                        {game.description}
                      </p>

                      {/* Play Button */}
                      <div>
                        <div
                          className={cn(
                            'inline-flex items-center gap-2 px-6 py-3 rounded-xl',
                            'bg-primary text-primary-foreground font-medium text-sm',
                          )}
                        >
                          <span>Play</span>
                          <svg
                            className="size-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M13 7l5 5m0 0l-5 5m5-5H6"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              )
            })}
          </div>

          {/* Footer */}
          <footer className="text-center pt-8 border-t border-border/50">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <div className="h-px w-12 bg-border" />
              <span className="text-sm">New puzzles every day</span>
              <div className="h-px w-12 bg-border" />
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}
