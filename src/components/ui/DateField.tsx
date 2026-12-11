import { useState } from "react"
import { Modal, Pressable, Text, View } from "react-native"
import { Icon } from "./Icon"
import { Button } from "./Button"
import { Colors } from "@/constants/theme"
import {
  formatLongDate,
  getMonthName,
  isValidDateKey,
  pad,
  parseDateKey,
  toDateKey,
  todayKey
} from "@/utils/date"

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"]

interface DateFieldProps {
  label: string
  /** `YYYY-MM-DD` or empty */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  error?: string
}

export const DateField = ({
  label,
  value,
  onChange,
  placeholder = "Select a date",
  error
}: DateFieldProps) => {
  const [open, setOpen] = useState(false)
  const initial = isValidDateKey(value) ? parseDateKey(value) : new Date()
  const [year, setYear] = useState(initial.getFullYear())
  const [month, setMonth] = useState(initial.getMonth())

  const openPicker = () => {
    const base = isValidDateKey(value) ? parseDateKey(value) : new Date()
    setYear(base.getFullYear())
    setMonth(base.getMonth())
    setOpen(true)
  }

  const shiftMonth = (delta: number) => {
    const next = new Date(year, month + delta, 1)
    setYear(next.getFullYear())
    setMonth(next.getMonth())
  }

  const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7 // Monday first
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ]
  const today = todayKey()

  const select = (day: number) => {
    onChange(`${year}-${pad(month + 1)}-${pad(day)}`)
    setOpen(false)
  }

  const hasValue = isValidDateKey(value)

  return (
    <View className="mb-4">
      <Text className="text-sm font-semibold text-ink mb-1.5">{label}</Text>
      <Pressable
        onPress={openPicker}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${hasValue ? formatLongDate(value) : "not set"}`}
        className={`flex-row items-center rounded-2xl border bg-white px-4 py-3.5 active:opacity-80 ${
          error ? "border-danger" : "border-line"
        }`}
      >
        <Icon name="calendar-today" size={20} color={hasValue ? Colors.primary : Colors.inkFaint} />
        <Text
          className={`flex-1 ml-3 text-base ${hasValue ? "text-ink" : "text-ink-faint"}`}
          numberOfLines={1}
        >
          {hasValue ? formatLongDate(value) : placeholder}
        </Text>
        <Icon name="expand-more" size={22} color={Colors.inkSoft} />
      </Pressable>
      {error ? <Text className="text-danger text-xs font-medium mt-1.5">{error}</Text> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          className="flex-1 bg-primary-dark/50 justify-center px-5"
          onPress={() => setOpen(false)}
        >
          {/* Inner Pressable swallows taps so only the backdrop closes the modal. */}
          <Pressable className="bg-white rounded-3xl p-5 w-full self-center" style={{ maxWidth: 420 }}>
            <View className="flex-row items-center justify-between mb-3">
              <Pressable
                onPress={() => shiftMonth(-1)}
                hitSlop={8}
                accessibilityLabel="Previous month"
                className="w-10 h-10 rounded-xl bg-primary-light items-center justify-center active:opacity-70"
              >
                <Icon name="chevron-left" size={24} color={Colors.primaryDark} />
              </Pressable>
              <Text className="text-lg font-extrabold text-primary-dark">
                {getMonthName(month)} {year}
              </Text>
              <Pressable
                onPress={() => shiftMonth(1)}
                hitSlop={8}
                accessibilityLabel="Next month"
                className="w-10 h-10 rounded-xl bg-primary-light items-center justify-center active:opacity-70"
              >
                <Icon name="chevron-right" size={24} color={Colors.primaryDark} />
              </Pressable>
            </View>

            <View className="flex-row mb-1">
              {WEEKDAYS.map((d, i) => (
                <Text
                  key={i}
                  className="text-xs font-bold text-ink-faint text-center"
                  style={{ width: "14.2857%" }}
                >
                  {d}
                </Text>
              ))}
            </View>
            <View className="flex-row flex-wrap">
              {cells.map((day, i) => {
                if (day === null) return <View key={`b${i}`} style={{ width: "14.2857%", height: 44 }} />
                const key = toDateKey(new Date(year, month, day))
                const selected = key === value
                const isToday = key === today
                return (
                  <View key={key} style={{ width: "14.2857%", height: 44 }} className="items-center justify-center">
                    <Pressable
                      onPress={() => select(day)}
                      accessibilityRole="button"
                      accessibilityLabel={formatLongDate(key)}
                      accessibilityState={{ selected }}
                      className={`w-10 h-10 rounded-full items-center justify-center active:opacity-70 ${
                        selected ? "bg-primary" : isToday ? "bg-secondary" : ""
                      }`}
                    >
                      <Text
                        className={`text-sm font-semibold ${
                          selected ? "text-white" : isToday ? "text-primary-dark" : "text-ink"
                        }`}
                      >
                        {day}
                      </Text>
                    </Pressable>
                  </View>
                )
              })}
            </View>

            <View className="flex-row gap-3 mt-4">
              <Button
                title="Today"
                variant="secondary"
                small
                className="flex-1"
                onPress={() => {
                  onChange(todayKey())
                  setOpen(false)
                }}
              />
              <Button title="Cancel" variant="outline" small className="flex-1" onPress={() => setOpen(false)} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}
