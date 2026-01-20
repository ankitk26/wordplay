import { createFileRoute } from '@tanstack/react-router'
import { SpellingBee } from '@/components/games/spelling-bee'

export const Route = createFileRoute('/spelling-bee')({
  component: SpellingBeePage,
})

function SpellingBeePage() {
  return <SpellingBee />
}
