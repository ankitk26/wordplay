import { useEffect, useRef, useState } from "react"
import { Link } from "@tanstack/react-router"
import { cn } from "@/lib/utils"

// Sample puzzles: [category name, [4 words]]
type Puzzle = Array<[string, Array<string>]>

const SAMPLE_PUZZLES: Array<Puzzle> = [
  [
    ["Fruits", ["APPLE", "BANANA", "ORANGE", "GRAPE"]],
    ["Vegetables", ["CARROT", "BROCCOLI", "TOMATO", "POTATO"]],
    ["Animals", ["DOG", "CAT", "BIRD", "FISH"]],
    ["Colors", ["RED", "BLUE", "GREEN", "YELLOW"]],
  ],
  [
    ["Planets", ["MARS", "VENUS", "EARTH", "JUPITER"]],
    ["Oceans", ["PACIFIC", "ATLANTIC", "INDIAN", "ARCTIC"]],
    ["Seasons", ["SPRING", "SUMMER", "FALL", "WINTER"]],
    ["Directions", ["NORTH", "SOUTH", "EAST", "WEST"]],
  ],
  [
    ["Programming", ["PYTHON", "JAVA", "RUST", "SWIFT"]],
    ["Browsers", ["CHROME", "FIREFOX", "SAFARI", "EDGE"]],
    ["Social Media", ["TWITTER", "FACEBOOK", "INSTAGRAM", "TIKTOK"]],
    ["Tech Giants", ["GOOGLE", "APPLE", "AMAZON", "MICROSOFT"]],
  ],
  [
    ["Instruments", ["PIANO", "GUITAR", "VIOLIN", "DRUMS"]],
    ["Sports", ["SOCCER", "TENNIS", "GOLF", "HOCKEY"]],
    ["Countries", ["FRANCE", "ITALY", "SPAIN", "GERMANY"]],
    ["Capitals", ["PARIS", "LONDON", "TOKYO", "BERLIN"]],
  ],
  [
    ["Body Parts", ["HEAD", "ARM", "LEG", "HAND"]],
    ["Subjects", ["MATH", "SCIENCE", "HISTORY", "ENGLISH"]],
    ["Weather", ["RAIN", "SNOW", "SUN", "WIND"]],
    ["Transport", ["CAR", "BIKE", "TRAIN", "PLANE"]],
  ],
]

const CATEGORY_COLORS = [
  { bg: "bg-emerald-500", text: "text-white" },
  { bg: "bg-violet-500", text: "text-white" },
  { bg: "bg-sky-500", text: "text-white" },
  { bg: "bg-rose-500", text: "text-white" },
]

type SelectionState = "unselected" | "selected" | "correct" | "incorrect"

interface WordState {
  word: string
  category: string
  state: SelectionState
  groupIndex: number
}

export function Connections() {
  const [puzzleIndex, setPuzzleIndex] = useState(0)
  const puzzle = SAMPLE_PUZZLES[puzzleIndex]
  const containerRef = useRef<HTMLDivElement>(null)

  const [words, setWords] = useState<Array<WordState>>(() => {
    const allWords: Array<WordState> = []
    puzzle.forEach(([category, categoryWords], groupIdx) => {
      categoryWords.forEach((word) => {
        allWords.push({
          word,
          category,
          state: "unselected",
          groupIndex: groupIdx,
        })
      })
    })
    return allWords.sort(() => Math.random() - 0.5)
  })

  const [selectedIndices, setSelectedIndices] = useState<Array<number>>([])
  const [mistakes, setMistakes] = useState(0)
  const [foundGroups, setFoundGroups] = useState<Array<number>>([])
  const [message, setMessage] = useState("")
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    containerRef.current?.focus()
  }, [puzzleIndex])

  const handleWordClick = (index: number) => {
    if (isComplete) return
    const word = words[index]

    if (word.state === "correct") return
    if (foundGroups.includes(word.groupIndex)) return

    if (selectedIndices.includes(index)) {
      setSelectedIndices((prev) => prev.filter((i) => i !== index))
      setWords((prev) => {
        const newWords = [...prev]
        newWords[index] = { ...newWords[index], state: "unselected" }
        return newWords
      })
    } else if (selectedIndices.length < 4) {
      setSelectedIndices((prev) => [...prev, index])
      setWords((prev) => {
        const newWords = [...prev]
        newWords[index] = { ...newWords[index], state: "selected" }
        return newWords
      })
    }
  }

  const handleSubmit = () => {
    if (selectedIndices.length !== 4) {
      setMessage("Select 4 words")
      return
    }

    const selectedWords = selectedIndices.map((idx) => words[idx])
    const groupIndices = new Set(selectedWords.map((w) => w.groupIndex))

    if (groupIndices.size === 1) {
      const groupIndex = selectedWords[0].groupIndex
      const newFoundGroups = [...foundGroups, groupIndex]
      setFoundGroups(newFoundGroups)

      setWords((prev) => {
        const newWords = [...prev]
        selectedIndices.forEach((idx) => {
          newWords[idx] = { ...newWords[idx], state: "correct" }
        })
        return newWords
      })

      setSelectedIndices([])
      setMessage("")

      // Auto-win when only one group is left (3 groups found)
      if (newFoundGroups.length === 3) {
        // Automatically mark the remaining group as found
        const remainingGroupIndex = puzzle.findIndex(
          (_, idx) => !newFoundGroups.includes(idx),
        )
        if (remainingGroupIndex !== -1) {
          setFoundGroups((prev) => [...prev, remainingGroupIndex])
          setWords((prev) => {
            const newWords = [...prev]
            prev.forEach((word, idx) => {
              if (word.groupIndex === remainingGroupIndex) {
                newWords[idx] = { ...word, state: "correct" }
              }
            })
            return newWords
          })
        }
        setIsComplete(true)
        setMessage("Perfect!")
      } else if (newFoundGroups.length === 4) {
        setIsComplete(true)
        setMessage("Perfect!")
      }
    } else {
      setMistakes((prev) => prev + 1)
      setWords((prev) => {
        const newWords = [...prev]
        selectedIndices.forEach((idx) => {
          newWords[idx] = { ...newWords[idx], state: "incorrect" }
        })
        return newWords
      })

      setTimeout(() => {
        setWords((prev) => {
          const newWords = [...prev]
          selectedIndices.forEach((idx) => {
            if (newWords[idx].state === "incorrect") {
              newWords[idx] = { ...newWords[idx], state: "unselected" }
            }
          })
          return newWords
        })
        setSelectedIndices([])
      }, 800)

      setMessage("Try again")

      if (mistakes >= 3) {
        setMessage("Game Over")
        setIsComplete(true)
      }
    }
  }

  const handleDeselect = () => {
    setSelectedIndices([])
    setWords((prev) => {
      const newWords = [...prev]
      prev.forEach((word, idx) => {
        if (word.state === "selected") {
          newWords[idx] = { ...word, state: "unselected" }
        }
      })
      return newWords
    })
  }

  const handleNewGame = () => {
    const newIndex = (puzzleIndex + 1) % SAMPLE_PUZZLES.length
    setPuzzleIndex(newIndex)
    const newPuzzle = SAMPLE_PUZZLES[newIndex]
    const allWords: Array<WordState> = []
    newPuzzle.forEach(([category, categoryWords], groupIdx) => {
      categoryWords.forEach((word) => {
        allWords.push({
          word,
          category,
          state: "unselected",
          groupIndex: groupIdx,
        })
      })
    })
    setWords(allWords.sort(() => Math.random() - 0.5))
    setSelectedIndices([])
    setMistakes(0)
    setFoundGroups([])
    setMessage("")
    setIsComplete(false)
  }

  // Filter out found groups from display - they'll be shown at bottom
  const remainingWords = words.filter(
    (w) => !foundGroups.includes(w.groupIndex),
  )

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-background p-2 sm:p-4 focus:outline-none flex flex-col"
      onClick={() => containerRef.current?.focus()}
      tabIndex={0}
    >
      {/* Subtle background */}

      <div className="relative z-10 max-w-2xl mx-auto w-full flex flex-col">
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
            Connections
          </h1>
          <button
            onClick={handleNewGame}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            New
          </button>
        </header>

        {/* Game Content */}
        <div className="flex flex-col py-4">
          {/* Mistakes */}
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-xs sm:text-sm text-muted-foreground">
              Mistakes:
            </span>
            <div className="flex gap-1">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "size-2.5 sm:size-3 rounded-full transition-colors",
                    i < mistakes ? "bg-rose-500" : "bg-muted",
                  )}
                />
              ))}
            </div>
          </div>

          {/* Found Groups - Show at top of grid in order found */}
          {foundGroups.length > 0 && !(isComplete && mistakes >= 4) && (
            <div className="space-y-1.5 mb-3">
              {foundGroups.map((groupIdx) => {
                const color = CATEGORY_COLORS[groupIdx]
                const [category, categoryWords] = puzzle[groupIdx]
                return (
                  <div
                    key={groupIdx}
                    className={cn(
                      "p-2 sm:p-3 rounded-lg sm:rounded-xl text-center",
                      color.bg,
                      color.text,
                    )}
                  >
                    <div className="font-bold text-xs sm:text-sm">
                      {category}
                    </div>
                    <div className="text-[10px] sm:text-xs opacity-90">
                      {categoryWords.join(", ")}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Word Grid - Hide when game is lost */}
          {!(isComplete && mistakes >= 4) && (
            <>
              <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-lg mx-auto">
                {remainingWords.map((wordState) => {
                  const originalIndex = words.findIndex((w) => w === wordState)
                  const isSelected = selectedIndices.includes(originalIndex)
                  const isIncorrect = wordState.state === "incorrect"

                  return (
                    <button
                      key={originalIndex}
                      onClick={() => handleWordClick(originalIndex)}
                      disabled={isComplete || isIncorrect}
                      className={cn(
                        "h-16 sm:h-20 rounded-lg font-medium text-xs sm:text-sm px-2 py-2",
                        "transition-all duration-200 flex items-center justify-center",
                        "max-w-full",
                        isSelected &&
                          "bg-primary text-primary-foreground scale-95",
                        isIncorrect && "bg-rose-500/20 text-rose-500 scale-95",
                        !isSelected &&
                          !isIncorrect &&
                          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                        "active:scale-90",
                      )}
                    >
                      <span className="truncate">{wordState.word}</span>
                    </button>
                  )
                })}
              </div>

              {/* Message */}
              {message && !isComplete && (
                <div className="text-center text-xs sm:text-sm text-muted-foreground mt-3">
                  {message}
                </div>
              )}

              {/* Controls */}
              {!isComplete && selectedIndices.length > 0 && (
                <div className="flex gap-2 justify-center mt-3">
                  <button
                    onClick={handleDeselect}
                    className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-border text-xs sm:text-sm font-medium hover:bg-muted transition-colors"
                  >
                    Deselect
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={selectedIndices.length !== 4}
                    className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-primary text-primary-foreground text-xs sm:text-sm font-medium disabled:opacity-50 hover:opacity-90 transition-opacity"
                  >
                    Submit
                  </button>
                </div>
              )}
            </>
          )}

          {/* Game Complete */}
          {isComplete && (
            <div className="text-center mt-4 space-y-3">
              <p
                className={cn(
                  "text-lg sm:text-xl font-bold",
                  mistakes < 4 ? "text-emerald-500" : "text-muted-foreground",
                )}
              >
                {mistakes < 4 ? "Well done!" : "Game Over"}
              </p>

              {/* Show solution if lost */}
              {mistakes >= 4 && (
                <div className="space-y-1.5 mt-4">
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2">
                    Solution:
                  </p>
                  {puzzle.map(([category, categoryWords], groupIdx) => {
                    const color = CATEGORY_COLORS[groupIdx]
                    return (
                      <div
                        key={groupIdx}
                        className={cn(
                          "p-2 sm:p-3 rounded-lg sm:rounded-xl text-center",
                          color.bg,
                          color.text,
                        )}
                      >
                        <div className="font-bold text-xs sm:text-sm">
                          {category}
                        </div>
                        <div className="text-[10px] sm:text-xs opacity-90">
                          {categoryWords.join(", ")}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              <button
                onClick={handleNewGame}
                className="px-4 sm:px-6 py-1.5 sm:py-2 rounded-lg bg-primary text-primary-foreground font-medium text-xs sm:text-sm hover:opacity-90 transition-opacity mt-4"
              >
                Play Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
