import "@/global.css"
import { Slot } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { AuthProvider } from "@/context/AuthContext"
import { LoaderProvider } from "@/context/LoaderContext"
import { ToastProvider } from "@/context/ToastContext"

const RootLayout = () => {
  return (
    <LoaderProvider>
      <AuthProvider>
        <ToastProvider>
          <StatusBar style="dark" />
          <Slot />
        </ToastProvider>
      </AuthProvider>
    </LoaderProvider>
  )
}

export default RootLayout
