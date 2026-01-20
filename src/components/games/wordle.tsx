import { useEffect, useRef, useState } from "react"
import { Link } from "@tanstack/react-router"
import { cn } from "@/lib/utils"

// Sample words for Wordle
const SAMPLE_WORDS = ["CRANE", "PLANT", "OCEAN", "MUSIC", "DREAM"]

type LetterState = "correct" | "present" | "absent" | "empty"

interface Letter {
  char: string
  state: LetterState
}

export function Wordle() {
  const [currentWord, setCurrentWord] = useState(
    () => SAMPLE_WORDS[Math.floor(Math.random() * SAMPLE_WORDS.length)],
  )
  const [guesses, setGuesses] = useState<Array<Array<Letter>>>([])
  const [currentGuess, setCurrentGuess] = useState("")
  const [isComplete, setIsComplete] = useState(false)
  const [isGameOver, setIsGameOver] = useState(false)
  const [animatingRow, setAnimatingRow] = useState<number | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Calculate letter states with proper duplicate handling
  const calculateLetterStates = (
    guess: string,
    word: string,
  ): Array<Letter> => {
    const result: Array<Letter> = guess
      .split("")
      .map((char) => ({ char, state: "absent" as LetterState }))
    const wordLetters = word.split("")
    const used = Array.from({ length: 5 }).fill(false) as boolean[]

    // First pass: mark exact matches
    for (let i = 0; i < 5; i++) {
      if (guess[i] === word[i]) {
        result[i].state = "correct"
        used[i] = true
      }
    }

    // Second pass: mark present letters (not already matched)
    for (let i = 0; i < 5; i++) {
      if (result[i].state === "correct") continue

      for (let j = 0; j < 5; j++) {
        if (!used[j] && wordLetters[j] === guess[i]) {
          result[i].state = "present"
          used[j] = true
          break
        }
      }
    }

    return result
  }

  const handleKeyPress = (key: string) => {
    if (isComplete || isGameOver) return

    if (key === "ENTER" && currentGuess.length === 5) {
      const newGuess = calculateLetterStates(currentGuess, currentWord)

      const newGuesses = [...guesses, newGuess]
      const newRowIndex = newGuesses.length - 1
      setGuesses(newGuesses)
      setCurrentGuess("")
      setAnimatingRow(newRowIndex)

      // Clear animation after animation completes
      setTimeout(() => {
        setAnimatingRow(null)
      }, 300)

      if (currentGuess === currentWord) {
        setIsComplete(true)
      } else if (newGuesses.length >= 6) {
        setIsGameOver(true)
      }
    } else if (key === "BACKSPACE") {
      setCurrentGuess((prev) => prev.slice(0, -1))
    } else if (key.length === 1 && /[A-Za-z]/.test(key)) {
      if (currentGuess.length < 5) {
        setCurrentGuess((prev) => (prev + key.toUpperCase()).slice(0, 5))
      } else {
        // If row is full, replace the last letter
        setCurrentGuess((prev) => prev.slice(0, 4) + key.toUpperCase())
      }
    }
  }

  const keyboardRows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
  ]

  const getKeyState = (key: string): LetterState => {
    let hasCorrect = false
    let hasPresent = false
    let hasAbsent = false

    for (const guess of guesses) {
      for (const letter of guess) {
        if (letter.char === key) {
          if (letter.state === "correct") hasCorrect = true
          if (letter.state === "present") hasPresent = true
          if (letter.state === "absent") hasAbsent = true
        }
      }
    }

    if (hasCorrect) return "correct"
    if (hasPresent) return "present"
    if (hasAbsent) return "absent"
    return "empty"
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (isComplete || isGameOver) return

    // Ignore if modifier keys are pressed (Alt, Ctrl, Meta)
    if (e.altKey || e.ctrlKey || e.metaKey) {
      return
    }

    if (e.key === "Enter") {
      e.preventDefault()
      handleKeyPress("ENTER")
    } else if (e.key === "Backspace") {
      e.preventDefault()
      handleKeyPress("BACKSPACE")
    } else if (e.key.length === 1 && /[A-Za-z]/.test(e.key)) {
      e.preventDefault()
      handleKeyPress(e.key.toUpperCase())
    }
  }

  // Auto-focus container on mount and after new game
  useEffect(() => {
    containerRef.current?.focus()
  }, [currentWord])

  const handleContainerClick = () => {
    containerRef.current?.focus()
  }

  const handleNewGame = () => {
    const newWord =
      SAMPLE_WORDS[Math.floor(Math.random() * SAMPLE_WORDS.length)]
    setCurrentWord(newWord)
    setGuesses([])
    setCurrentGuess("")
    setIsComplete(false)
    setIsGameOver(false)
    setAnimatingRow(null)
    containerRef.current?.focus()
  }

  return (
    <div
      ref={containerRef}
      className="h-screen bg-background p-2 sm:p-4 focus:outline-none overflow-hidden flex flex-col"
      onKeyDown={handleKeyDown}
      onClick={handleContainerClick}
      tabIndex={0}
    >
      <div className="relative z-10 max-w-lg mx-auto w-full flex-1 flex flex-col min-h-0">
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
            Wordle
          </h1>
          <div className="w-5" />
        </header>

        {/* Game Board */}
        <div className="flex-1 flex flex-col items-center justify-center py-4 sm:py-6 min-h-0">
          <div
            className={cn(
              "flex flex-col items-center",
              isComplete || isGameOver ? "gap-1" : "gap-1.5 sm:gap-2",
            )}
          >
            {Array.from({ length: 6 }).map((_, rowIdx) => {
              const guess = guesses[rowIdx]
              const isCurrentRow =
                rowIdx === guesses.length && !isComplete && !isGameOver
              const shouldAnimate = animatingRow === rowIdx

              return (
                <div
                  key={rowIdx}
                  className={cn(
                    "flex",
                    isComplete || isGameOver ? "gap-1" : "gap-1.5 sm:gap-2",
                  )}
                >
                  {Array.from({ length: 5 }).map((_col, colIdx) => {
                    let letter: Letter
                    let animate = false

                    if (guess !== undefined) {
                      letter = guess[colIdx]
                      animate = shouldAnimate
                    } else if (isCurrentRow) {
                      letter = {
                        char: currentGuess[colIdx] || "",
                        state: "empty",
                      }
                    } else {
                      letter = { char: "", state: "empty" }
                    }

                    return (
                      <div
                        key={colIdx}
                        className={cn(
                          "size-11 sm:size-13 md:size-14 flex items-center justify-center",
                          "text-lg sm:text-xl md:text-2xl font-bold rounded-lg",
                          "border-2 transition-all duration-200",
                          letter.state === "correct" &&
                            "bg-emerald-500 text-white border-emerald-600",
                          letter.state === "present" &&
                            "bg-violet-500 text-white border-violet-600",
                          letter.state === "absent" &&
                            "bg-muted/80 text-muted-foreground border-border",
                          letter.state === "empty" &&
                            letter.char &&
                            "bg-card border-foreground/20",
                          letter.state === "empty" &&
                            !letter.char &&
                            "bg-card/50 border-border/50",
                          animate && "animate-in zoom-in-90 duration-200",
                        )}
                        style={{
                          animationDelay: animate
                            ? `${colIdx * 50}ms`
                            : undefined,
                        }}
                      >
                        {letter.char}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>

          {/* Game Status */}
          {(isComplete || isGameOver) && (
            <div className="mt-4 text-center space-y-3">
              <div className="space-y-1">
                <p
                  className={cn(
                    "text-lg sm:text-xl font-bold",
                    isComplete ? "text-emerald-500" : "text-muted-foreground",
                  )}
                >
                  {isComplete ? "Brilliant!" : "Game Over"}
                </p>
                <p className="text-sm text-muted-foreground">
                  The word was{" "}
                  <span className="font-semibold text-foreground">
                    {currentWord}
                  </span>
                </p>
              </div>
              <button
                onClick={handleNewGame}
                className="px-6 py-2 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
              >
                Play Again
              </button>
            </div>
          )}
        </div>

        {/* Keyboard */}
        <div
          className={cn(
            "pb-2 sm:pb-4 space-y-1.5",
            (isComplete || isGameOver) && "hidden sm:block",
          )}
        >
          {keyboardRows.map((row, rowIdx) => (
            <div key={rowIdx} className="flex justify-center gap-1 sm:gap-1.5">
              {row.map((key) => {
                const keyState = key.length === 1 ? getKeyState(key) : "empty"
                const isSpecial = key === "ENTER" || key === "BACKSPACE"

                return (
                  <button
                    key={key}
                    className={cn(
                      "h-10 sm:h-11 rounded-lg font-semibold transition-all duration-150",
                      "text-xs sm:text-sm",
                      isSpecial
                        ? "px-2 sm:px-3 min-w-[50px] sm:min-w-[60px]"
                        : "size-8 sm:size-10",
                      keyState === "correct" && "bg-emerald-500 text-white",
                      keyState === "present" && "bg-violet-500 text-white",
                      keyState === "absent" &&
                        "bg-muted/60 text-muted-foreground",
                      keyState === "empty" &&
                        "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                      "active:scale-95",
                    )}
                    onClick={() => handleKeyPress(key)}
                  >
                    {key === "BACKSPACE" ? (
                      <svg
                        className="size-5 mx-auto"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z"
                        />
                      </svg>
                    ) : (
                      key
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
