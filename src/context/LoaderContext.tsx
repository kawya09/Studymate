// context/LoaderContext.tsx
import React, { createContext, useState, ReactNode } from "react"
import { View, ActivityIndicator, Text } from "react-native"
import { Colors } from "@/constants/theme"

interface LoaderContextProps {
  showLoader: () => void
  hideLoader: () => void
  isLoading: boolean
}

export const LoaderContext = createContext<LoaderContextProps>({
  showLoader: () => {},
  hideLoader: () => {},
  isLoading: false
})

export const LoaderProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(false)

  const showLoader = () => setIsLoading(true)
  const hideLoader = () => setIsLoading(false)

  return (
    <LoaderContext.Provider value={{ showLoader, hideLoader, isLoading }}>
      {children}

      {isLoading && (
        <View
          className="absolute top-0 left-0 right-0 bottom-0 justify-center items-center bg-primary-dark/40"
          accessibilityViewIsModal
        >
          <View className="bg-white px-8 py-6 rounded-3xl items-center">
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text className="text-ink-soft text-sm font-medium mt-3">Just a moment</Text>
          </View>
        </View>
      )}
    </LoaderContext.Provider>
  )
}
