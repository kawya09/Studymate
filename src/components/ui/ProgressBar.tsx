import { View } from "react-native"

interface ProgressBarProps {
  /** 0-100 */
  percent: number
  /** `onDark` renders a yellow fill on a translucent track (for the dark green hero). */
  tone?: "green" | "yellow" | "onDark"
  height?: number
  color?: string
}

const TRACK = { green: "bg-primary-light", yellow: "bg-secondary-light", onDark: "bg-white/20" }
const FILL = { green: "bg-primary", yellow: "bg-secondary", onDark: "bg-secondary" }

export const ProgressBar = ({ percent, tone = "green", height = 10, color }: ProgressBarProps) => {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 0))
  return (
    <View
      className={`w-full rounded-full overflow-hidden ${TRACK[tone]}`}
      style={{ height }}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
    >
      <View
        className={`h-full rounded-full ${color ? "" : FILL[tone]}`}
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </View>
  )
}
