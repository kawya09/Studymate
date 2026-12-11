import type { ComponentProps } from "react"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { Colors } from "@/constants/theme"

export type IconName = ComponentProps<typeof MaterialIcons>["name"]

interface IconProps {
  name: IconName
  size?: number
  color?: string
}

export const Icon = ({ name, size = 22, color = Colors.ink }: IconProps) => (
  <MaterialIcons name={name} size={size} color={color} />
)
