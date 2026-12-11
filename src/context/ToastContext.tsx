import React, { createContext, ReactNode, useCallback, useEffect, useRef, useState } from "react"
import { Animated, Platform, Text, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Icon, type IconName } from "@/components/ui/Icon"
import { Colors } from "@/constants/theme"

export type ToastType = "success" | "error" | "info"

interface ToastContextProps {
  showToast: (message: string, type?: ToastType) => void
  showSuccess: (message: string) => void
  showError: (message: string) => void
}

export const ToastContext = createContext<ToastContextProps>({
  showToast: () => {},
  showSuccess: () => {},
  showError: () => {}
})

const STYLES: Record<ToastType, { bg: string; fg: string; icon: IconName }> = {
  success: { bg: Colors.primaryDark, fg: Colors.white, icon: "check-circle" },
  error: { bg: Colors.danger, fg: Colors.white, icon: "error-outline" },
  info: { bg: Colors.secondary, fg: Colors.primaryDark, icon: "info-outline" }
}

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const insets = useSafeAreaInsets()
  const [toast, setToast] = useState<{ id: number; message: string; type: ToastType } | null>(null)
  const [opacity] = useState(() => new Animated.Value(0))
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      if (timer.current) clearTimeout(timer.current)
      setToast({ id: Date.now(), message, type })
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: Platform.OS !== "web"
      }).start()
      timer.current = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: Platform.OS !== "web"
        }).start(() => setToast(null))
      }, type === "error" ? 4500 : 2600)
    },
    [opacity]
  )

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    []
  )

  const style = toast ? STYLES[toast.type] : STYLES.info

  return (
    <ToastContext.Provider
      value={{
        showToast,
        showSuccess: (m) => showToast(m, "success"),
        showError: (m) => showToast(m, "error")
      }}
    >
      {children}
      {toast && (
        <Animated.View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={{
            position: "absolute",
            top: insets.top + 8,
            left: 16,
            right: 16,
            opacity,
            transform: [
              { translateY: opacity.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) }
            ]
          }}
        >
          <View
            style={{ backgroundColor: style.bg }}
            className="flex-row items-center px-4 py-3 rounded-2xl"
          >
            <Icon name={style.icon} size={22} color={style.fg} />
            <Text style={{ color: style.fg }} className="flex-1 ml-3 text-sm font-semibold">
              {toast.message}
            </Text>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  )
}
