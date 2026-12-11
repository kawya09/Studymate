import { Text, View } from "react-native"
import type { DayProgress } from "@/service/progress.service"
import { formatDuration } from "@/utils/date"

const CHART_HEIGHT = 120

/** Planned (light) vs studied (solid) minutes for each day of the week. */
export const WeeklyChart = ({ days }: { days: DayProgress[] }) => {
  const max = Math.max(60, ...days.map((d) => Math.max(d.plannedMinutes, d.studiedMinutes)))
  const scale = (minutes: number) => Math.round((minutes / max) * CHART_HEIGHT)

  return (
    <View>
      <View className="flex-row items-end justify-between" style={{ height: CHART_HEIGHT + 4 }}>
        {days.map((day) => {
          const barHeight = Math.max(scale(Math.max(day.plannedMinutes, day.studiedMinutes)), 6)
          const studied = scale(day.studiedMinutes)
          return (
            <View
              key={day.dateKey}
              className="flex-1 items-center justify-end"
              accessible
              accessibilityLabel={`${day.label}: studied ${formatDuration(day.studiedMinutes)} of ${formatDuration(day.plannedMinutes)} planned`}
            >
              <View
                className="w-7 rounded-xl bg-primary-light justify-end overflow-hidden"
                style={{ height: barHeight }}
              >
                <View
                  className={`w-full rounded-xl ${day.isToday ? "bg-secondary" : "bg-primary"}`}
                  style={{ height: studied }}
                />
              </View>
            </View>
          )
        })}
      </View>
      <View className="flex-row justify-between mt-2">
        {days.map((day) => (
          <View key={day.dateKey} className="flex-1 items-center">
            <Text
              className={`text-xs ${day.isToday ? "font-extrabold text-primary-dark" : "font-medium text-ink-soft"}`}
            >
              {day.label}
            </Text>
            <Text className="text-[10px] text-ink-faint mt-0.5">
              {day.studiedMinutes > 0 ? formatDuration(day.studiedMinutes) : "-"}
            </Text>
          </View>
        ))}
      </View>
    </View>
  )
}
