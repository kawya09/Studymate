import { useRouter } from "expo-router"

/** Goes back, or to Home when the screen was opened directly (no history). */
export const useGoBack = () => {
  const router = useRouter()
  return () => {
    if (router.canGoBack()) router.back()
    else router.replace("/home")
  }
}
