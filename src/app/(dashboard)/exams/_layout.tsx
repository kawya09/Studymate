import { Stack } from "expo-router"

const Layout = () => {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="form" />
    </Stack>
  )
}

export default Layout
