import { createFileRoute } from '@tanstack/react-router'
import { Wordle } from '@/components/games/wordle'

export const Route = createFileRoute('/wordle')({
  component: WordlePage,
})

function WordlePage() {
  return <Wordle />
}
