import { useEffect, useRef, useState } from "react"
import { Link } from "@tanstack/react-router"
import { cn } from "@/lib/utils"

// Sample puzzles: [centerLetter, outerLetters, validWords]
const SAMPLE_PUZZLES: Array<[string, Array<string>, Array<string>]> = [
  [
    "E",
    ["A", "C", "L", "N", "R", "T"],
    [
      "CLEAR",
      "CENTER",
      "ELECT",
      "LATER",
      "REACT",
      "TREAT",
      "CLEAN",
      "ALTER",
      "RENTAL",
      "CRANE",
      "TRACE",
      "LANCE",
      "LEARN",
      "LEANT",
    ],
  ],
  [
    "I",
    ["A", "M", "N", "O", "P", "S"],
    [
      "MAIN",
      "PAIN",
      "SPIN",
      "MOAN",
      "SOAP",
      "SNAP",
      "SPAM",
      "NAPS",
      "MANS",
      "PANS",
      "IONS",
      "AMINO",
      "PIANO",
      "SIMIAN",
    ],
  ],
  [
    "O",
    ["B", "D", "G", "H", "L", "T"],
    [
      "BOLD",
      "GOLD",
      "HOLD",
      "TOLD",
      "BOTH",
      "GOTH",
      "LOOT",
      "BOOT",
      "HOOT",
      "TOOL",
      "BLOOD",
      "BOOTH",
      "TOOTH",
      "HOOD",
    ],
  ],
  [
    "U",
    ["C", "F", "H", "M", "P", "R"],
    [
      "CHURCH",
      "CRUSH",
      "RUMP",
      "HUMP",
      "PUMP",
      "CHUM",
      "MUCH",
      "URCH",
      "HUMOR",
      "CHUMP",
      "CRUMP",
      "HUMPH",
    ],
  ],
  [
    "A",
    ["B", "D", "E", "L", "M", "S"],
    [
      "BLAME",
      "SABLE",
      "AMBLE",
      "BALM",
      "LAMB",
      "SLAM",
      "DAME",
      "MADE",
      "BEAD",
      "LEAD",
      "MEAD",
      "SALAD",
      "MEDAL",
      "BLADE",
    ],
  ],
]

export function SpellingBee() {
  const [puzzleIndex, setPuzzleIndex] = useState(0)
  const currentPuzzle = SAMPLE_PUZZLES[puzzleIndex]
  const [centerLetter, outerLetters, validWords] = currentPuzzle
  const [foundWords, setFoundWords] = useState<Array<string>>([])
  const [currentWord, setCurrentWord] = useState("")
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error" | "">("")
  const [score, setScore] = useState(0)
  const [displayScore, setDisplayScore] = useState(0)
  const [shuffledOuter, setShuffledOuter] = useState(outerLetters)
  const containerRef = useRef<HTMLDivElement>(null)
  const animationRef = useRef<number | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      containerRef.current?.focus()
    }, 100)
    return () => clearTimeout(timer)
  }, [puzzleIndex])

  // Clear message after a delay
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("")
        setMessageType("")
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [message])

  const handleLetterClick = (letter: string) => {
    if (currentWord.length >= 20) return
    setCurrentWord((prev) => prev + letter)
  }

  const handleDelete = () => {
    setCurrentWord((prev) => prev.slice(0, -1))
  }

  const handleEnter = () => {
    const word = currentWord.toUpperCase()

    if (word.length < 4) {
      setMessage("Too short")
      setMessageType("error")
      return
    }

    // Check if word contains invalid letters
    const allValidLetters = [centerLetter, ...outerLetters]
    const invalidLetters = word
      .split("")
      .filter((letter) => !allValidLetters.includes(letter))
    if (invalidLetters.length > 0) {
      setMessage(
        `Invalid letter${
          invalidLetters.length > 1 ? "s" : ""
        }: ${invalidLetters.join(", ")}`,
      )
      setMessageType("error")
      return
    }

    if (!word.includes(centerLetter)) {
      setMessage("Missing center letter")
      setMessageType("error")
      return
    }

    if (foundWords.includes(word)) {
      setMessage("Already found")
      setMessageType("error")
      return
    }

    if (!validWords.includes(word)) {
      setMessage("Not in word list")
      setMessageType("error")
      return
    }

    const isPangram = new Set(word.split("")).size === 7
    const wordScore = isPangram
      ? word.length + 7
      : word.length === 4
        ? 1
        : word.length

    setFoundWords((prev) => [...prev, word])
    const newScore = score + wordScore
    setScore(newScore)

    // Animate counter from current displayScore to newScore
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }

    const startScore = displayScore
    const targetScore = newScore
    const difference = targetScore - startScore
    // Slower animation: 100ms per number, max 2000ms
    const duration = Math.min(Math.abs(difference) * 100, 2000)
    const startTime = performance.now()

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)

      // Easing function for smooth animation
      const easeOutCubic = 1 - Math.pow(1 - progress, 3)
      const currentScore = Math.round(startScore + difference * easeOutCubic)

      setDisplayScore(currentScore)

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      } else {
        setDisplayScore(targetScore)
        animationRef.current = null
      }
    }

    animationRef.current = requestAnimationFrame(animate)
    setCurrentWord("")
    if (isPangram) {
      setMessage("Pangram!")
      setMessageType("success")
    } else {
      setMessage("")
    }
  }

  const handleShuffle = () => {
    setShuffledOuter([...shuffledOuter].sort(() => Math.random() - 0.5))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return

    if (e.key === "Enter") {
      e.preventDefault()
      if (currentWord.length >= 4) {
        handleEnter()
      }
    } else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault()
      handleDelete()
    } else if (e.key.length === 1 && /[A-Za-z]/.test(e.key)) {
      e.preventDefault()
      const letter = e.key.toUpperCase()
      if (currentWord.length < 20) {
        setCurrentWord((prev) => prev + letter)
      }
    }
  }

  const getRank = () => {
    const maxScore = validWords.reduce((acc, word) => {
      const isPangram = new Set(word.split("")).size === 7
      return (
        acc +
        (isPangram ? word.length + 7 : word.length === 4 ? 1 : word.length)
      )
    }, 0)
    const percentage = (score / maxScore) * 100

    if (percentage >= 100) return "Queen Bee"
    if (percentage >= 70) return "Genius"
    if (percentage >= 50) return "Amazing"
    if (percentage >= 40) return "Great"
    if (percentage >= 25) return "Nice"
    if (percentage >= 15) return "Solid"
    if (percentage >= 8) return "Good"
    if (percentage >= 5) return "Moving Up"
    if (percentage >= 2) return "Good Start"
    return "Beginner"
  }

  const handleNewGame = () => {
    const newIndex = (puzzleIndex + 1) % SAMPLE_PUZZLES.length
    setPuzzleIndex(newIndex)
    setFoundWords([])
    setCurrentWord("")
    setScore(0)
    setDisplayScore(0)
    setMessage("")
    setShuffledOuter(SAMPLE_PUZZLES[newIndex][1])
  }

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="h-screen bg-background p-2 sm:p-4 focus:outline-none overflow-hidden flex flex-col"
      onKeyDown={handleKeyDown}
      onClick={() => containerRef.current?.focus()}
      tabIndex={0}
    >
      <div className="relative z-10 max-w-4xl mx-auto w-full flex-1 flex flex-col min-h-0">
        {/* Header */}
        <header className="flex items-center justify-between py-3 sm:py-4 border-b border-border/50">
          <Link
            to="/"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <svg
              className="size-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Spelling Bee
          </h1>
          <button
            onClick={handleNewGame}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            New
          </button>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row gap-4 py-4 min-h-0 overflow-hidden">
          {/* Main Game Area */}
          <div className="flex-1 flex flex-col items-center justify-center gap-4 sm:gap-6">
            {/* Score */}
            <div className="text-center">
              <div className="relative h-12 sm:h-16 flex items-center justify-center">
                <div className="text-3xl sm:text-4xl font-bold text-primary tabular-nums">
                  {displayScore}
                </div>
              </div>
              <div className="text-sm text-muted-foreground">{getRank()}</div>
            </div>

            {/* Current Word */}
            <div className="text-center min-h-12 flex flex-col items-center justify-center">
              <div className="text-2xl sm:text-3xl font-bold tracking-wide min-h-8 flex items-center justify-center gap-0.5">
                {currentWord.length > 0 ? (
                  currentWord.split("").map((letter, i) => {
                    const allValidLetters = [centerLetter, ...outerLetters]
                    const isValid = allValidLetters.includes(letter)

                    return (
                      <span
                        key={`${letter}-${i}`}
                        className={
                          letter === centerLetter
                            ? "text-primary"
                            : isValid
                              ? "text-foreground"
                              : "text-muted-foreground"
                        }
                      >
                        {letter}
                      </span>
                    )
                  })
                ) : (
                  <span className="text-muted-foreground/30">
                    Start typing...
                  </span>
                )}
                {currentWord.length > 0 && (
                  <span className="animate-pulse text-primary/50 ml-0.5">
                    |
                  </span>
                )}
              </div>
              {message && (
                <div
                  className={cn(
                    "text-sm mt-2 font-medium transition-opacity duration-200",
                    messageType === "success"
                      ? "text-emerald-500"
                      : "text-muted-foreground",
                  )}
                >
                  {message}
                </div>
              )}
            </div>

            {/* Honeycomb */}
            <div className="relative w-52 h-52 sm:w-60 sm:h-60">
              {/* Center letter */}
              <button
                onClick={() => handleLetterClick(centerLetter)}
                className={cn(
                  "absolute inset-0 m-auto z-10",
                  "size-14 sm:size-16 rounded-full",
                  "bg-primary text-primary-foreground",
                  "text-xl sm:text-2xl font-bold",
                  "flex items-center justify-center",
                  "transition-all duration-150 hover:scale-105 active:scale-95",
                  "shadow-lg shadow-primary/25",
                )}
              >
                {centerLetter}
              </button>

              {/* Outer letters */}
              {shuffledOuter.map((letter, idx) => {
                const angle = (idx * 60 - 90) * (Math.PI / 180)
                const radius = 75
                const x = Math.cos(angle) * radius
                const y = Math.sin(angle) * radius

                return (
                  <button
                    key={idx}
                    onClick={() => handleLetterClick(letter)}
                    className={cn(
                      "absolute inset-0 m-auto",
                      "size-12 sm:size-14 rounded-full",
                      "bg-secondary text-secondary-foreground",
                      "text-lg sm:text-xl font-bold",
                      "flex items-center justify-center",
                      "transition-all duration-150 hover:scale-105 active:scale-95",
                      "hover:bg-secondary/80",
                    )}
                    style={{
                      transform: `translate(${x}px, ${y}px)`,
                    }}
                  >
                    {letter}
                  </button>
                )
              })}
            </div>

            {/* Controls */}
            <div className="flex gap-2">
              <button
                onClick={handleDelete}
                disabled={!currentWord}
                className="px-4 py-2 rounded-lg border border-border text-sm font-medium disabled:opacity-50 hover:bg-muted transition-colors"
              >
                Delete
              </button>
              <button
                onClick={handleShuffle}
                className="px-4 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors"
              >
                Shuffle
              </button>
              <button
                onClick={handleEnter}
                disabled={currentWord.length < 4}
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50 hover:opacity-90 transition-opacity"
              >
                Enter
              </button>
            </div>
          </div>

          {/* Found Words */}
          <div className="lg:w-64 flex flex-col min-h-0 border-t lg:border-t-0 lg:border-l border-border/50 pt-4 lg:pt-0 lg:pl-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">
                Found: {foundWords.length}
              </span>
              <span className="text-xs text-muted-foreground">
                {validWords.length} words
              </span>
            </div>
            <div className="flex-1 overflow-auto">
              <div className="flex flex-wrap gap-1.5">
                {foundWords.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No words yet</p>
                ) : (
                  foundWords
                    .sort((a, b) => b.length - a.length || a.localeCompare(b))
                    .map((word, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-muted text-foreground rounded text-xs font-medium border border-border/50"
                      >
                        {word}
                      </span>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
