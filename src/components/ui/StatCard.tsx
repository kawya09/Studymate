import { Pressable, Text, View } from "react-native"
import { Icon, type IconName } from "./Icon"
import { Colors } from "@/constants/theme"

type Tone = "green" | "yellow" | "light" | "dark"

interface StatCardProps {
  label: string
  value: string | number
  icon: IconName
  tone?: Tone
  hint?: string
  onPress?: () => void
}

const TONES: Record<Tone, { box: string; value: string; label: string; iconBg: string; icon: string }> = {
  green: {
    box: "bg-primary",
    value: "text-white",
    label: "text-white/80",
    iconBg: "bg-white/20",
    icon: Colors.white
  },
  yellow: {
    box: "bg-secondary",
    value: "text-primary-dark",
    label: "text-primary-dark/70",
    iconBg: "bg-white/50",
    icon: Colors.primaryDark
  },
  light: {
    box: "bg-primary-light",
    value: "text-primary-dark",
    label: "text-ink-soft",
    iconBg: "bg-white",
    icon: Colors.primary
  },
  dark: {
    box: "bg-primary-dark",
    value: "text-white",
    label: "text-white/70",
    iconBg: "bg-white/15",
    icon: Colors.secondary
  }
}

export const StatCard = ({ label, value, icon, tone = "light", hint, onPress }: StatCardProps) => {
  const t = TONES[tone]
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : "text"}
      accessibilityLabel={`${label}: ${value}`}
      className={`flex-1 rounded-3xl p-4 active:opacity-90 ${t.box}`}
    >
      <View className={`w-9 h-9 rounded-xl items-center justify-center mb-3 ${t.iconBg}`}>
        <Icon name={icon} size={20} color={t.icon} />
      </View>
      <Text className={`text-3xl font-extrabold ${t.value}`} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text className={`text-sm font-semibold mt-0.5 ${t.label}`}>{label}</Text>
      {hint ? <Text className={`text-xs mt-1 ${t.label}`}>{hint}</Text> : null}
    </Pressable>
  )
}
