import { Redirect, Stack } from "expo-router"
import { useAuth } from "@/hooks/useAuth"
import { LoadingView } from "@/components/ui/LoadingView"

const AuthLayout = () => {
  const { user, loading } = useAuth()

  if (loading) return <LoadingView message="Opening StudyMate" />
  // Signed-in students never see the login screens.
  if (user) return <Redirect href="/home" />

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right"
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  )
}

export default AuthLayout
