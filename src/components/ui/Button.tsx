import { ActivityIndicator, Pressable, Text } from "react-native"
import { Icon, type IconName } from "./Icon"
import { Colors } from "@/constants/theme"

type Variant = "primary" | "secondary" | "outline" | "danger" | "ghost"

interface ButtonProps {
  title: string
  onPress: () => void
  variant?: Variant
  icon?: IconName
  loading?: boolean
  disabled?: boolean
  small?: boolean
  className?: string
}

const CONTAINER: Record<Variant, string> = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  outline: "bg-white border border-primary",
  danger: "bg-danger-light",
  ghost: "bg-transparent"
}
const TEXT: Record<Variant, string> = {
  primary: "text-white",
  secondary: "text-primary-dark",
  outline: "text-primary",
  danger: "text-danger",
  ghost: "text-primary"
}
const ICON_COLOR: Record<Variant, string> = {
  primary: Colors.white,
  secondary: Colors.primaryDark,
  outline: Colors.primary,
  danger: Colors.danger,
  ghost: Colors.primary
}

export const Button = ({
  title,
  onPress,
  variant = "primary",
  icon,
  loading = false,
  disabled = false,
  small = false,
  className = ""
}: ButtonProps) => {
  const inactive = disabled || loading
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      className={`flex-row items-center justify-center rounded-2xl active:opacity-80 ${
        small ? "px-4 py-2.5" : "px-5 py-4"
      } ${CONTAINER[variant]} ${inactive ? "opacity-60" : ""} ${className}`}
    >
      {loading ? (
        <ActivityIndicator size="small" color={ICON_COLOR[variant]} />
      ) : (
        <>
          {icon && <Icon name={icon} size={small ? 18 : 20} color={ICON_COLOR[variant]} />}
          <Text
            className={`font-bold ${small ? "text-sm" : "text-base"} ${TEXT[variant]} ${
              icon ? "ml-2" : ""
            }`}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  )
}
