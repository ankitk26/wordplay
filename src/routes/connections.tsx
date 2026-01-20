import { createFileRoute } from "@tanstack/react-router"
import { Connections } from "@/components/games/connections"

export const Route = createFileRoute("/connections")({
  component: ConnectionsPage,
})

function ConnectionsPage() {
  return <Connections />
}
