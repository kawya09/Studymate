import { Screen, ScreenHeader } from "./Screen"
import { EmptyState } from "./EmptyState"
import { Button } from "./Button"
import { useGoBack } from "@/hooks/useGoBack"

export const NotFoundView = ({ what }: { what: string }) => {
  const goBack = useGoBack()
  return (
    <Screen>
      <ScreenHeader title="Not found" onBack={goBack} />
      <EmptyState
        icon="search-off"
        title={`We couldn't find that ${what}`}
        message="It may have been deleted. Go back and pick another one."
      />
      <Button title="Go back" variant="outline" onPress={goBack} />
    </Screen>
  )
}
