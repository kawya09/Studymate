import type { ReactNode } from "react"
import { Pressable, View } from "react-native"

interface CardProps {
  children: ReactNode
  onPress?: () => void
  className?: string
  accessibilityLabel?: string
}

export const Card = ({ children, onPress, className = "", accessibilityLabel }: CardProps) => {
  const base = `bg-white rounded-3xl border border-line p-4 ${className}`
  if (!onPress) return <View className={base}>{children}</View>
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={`${base} active:opacity-80`}
    >
      {children}
    </Pressable>
  )
}
