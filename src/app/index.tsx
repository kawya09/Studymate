import { Redirect } from "expo-router"
import { useAuth } from "@/hooks/useAuth"
import { LoadingView } from "@/components/ui/LoadingView"

const IndexScreen = () => {
  const { user, loading } = useAuth()

  if (loading) return <LoadingView message="Opening StudyMate" />

  return <Redirect href={user ? "/home" : "/login"} />
}

export default IndexScreen
