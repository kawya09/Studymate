import { useState } from "react"
import { Modal, Pressable, Text, View } from "react-native"
import { Icon } from "./Icon"
import { Button } from "./Button"
import { Colors } from "@/constants/theme"
import { formatTime, isValidTime, pad } from "@/utils/date"

const HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]

interface TimeFieldProps {
  label: string
  /** `HH:mm` (24 hour) or empty */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  error?: string
}

const Option = ({
  label,
  selected,
  onPress
}: {
  label: string
  selected: boolean
  onPress: () => void
}) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityState={{ selected }}
    className={`items-center justify-center rounded-xl py-2.5 active:opacity-70 ${
      selected ? "bg-primary" : "bg-primary-light"
    }`}
    style={{ width: "23%" }}
  >
    <Text className={`font-bold text-sm ${selected ? "text-white" : "text-primary-dark"}`}>
      {label}
    </Text>
  </Pressable>
)

export const TimeField = ({
  label,
  value,
  onChange,
  placeholder = "Select a time",
  error
}: TimeFieldProps) => {
  const [open, setOpen] = useState(false)
  const [hour12, setHour12] = useState(9)
  const [minute, setMinute] = useState(0)
  const [pm, setPm] = useState(false)

  const hasValue = isValidTime(value)

  const openPicker = () => {
    if (hasValue) {
      const [h, m] = value.split(":").map(Number)
      setHour12(h % 12 === 0 ? 12 : h % 12)
      setMinute(m)
      setPm(h >= 12)
    }
    setOpen(true)
  }

  const confirm = () => {
    const hour24 = (hour12 % 12) + (pm ? 12 : 0)
    onChange(`${pad(hour24)}:${pad(minute)}`)
    setOpen(false)
  }

  return (
    <View className="mb-4">
      <Text className="text-sm font-semibold text-ink mb-1.5">{label}</Text>
      <Pressable
        onPress={openPicker}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${hasValue ? formatTime(value) : "not set"}`}
        className={`flex-row items-center rounded-2xl border bg-white px-4 py-3.5 active:opacity-80 ${
          error ? "border-danger" : "border-line"
        }`}
      >
        <Icon name="schedule" size={20} color={hasValue ? Colors.primary : Colors.inkFaint} />
        <Text
          className={`flex-1 ml-3 text-base ${hasValue ? "text-ink" : "text-ink-faint"}`}
          numberOfLines={1}
        >
          {hasValue ? formatTime(value) : placeholder}
        </Text>
      </Pressable>
      {error ? <Text className="text-danger text-xs font-medium mt-1.5">{error}</Text> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          className="flex-1 bg-primary-dark/50 justify-center px-5"
          onPress={() => setOpen(false)}
        >
          <Pressable className="bg-white rounded-3xl p-5 w-full self-center" style={{ maxWidth: 420 }}>
            <Text className="text-center text-4xl font-extrabold text-primary-dark">
              {hour12}:{pad(minute)}{" "}
              <Text className="text-2xl">{pm ? "PM" : "AM"}</Text>
            </Text>

            <Text className="text-sm font-semibold text-ink mt-4 mb-2">Hour</Text>
            <View className="flex-row flex-wrap justify-between gap-y-2">
              {HOURS.map((h) => (
                <Option key={h} label={String(h)} selected={h === hour12} onPress={() => setHour12(h)} />
              ))}
            </View>

            <Text className="text-sm font-semibold text-ink mt-4 mb-2">Minutes</Text>
            <View className="flex-row flex-wrap justify-between gap-y-2">
              {MINUTES.map((m) => (
                <Option key={m} label={pad(m)} selected={m === minute} onPress={() => setMinute(m)} />
              ))}
            </View>

            <View className="flex-row gap-3 mt-4">
              <Pressable
                onPress={() => setPm(false)}
                className={`flex-1 items-center py-3 rounded-xl ${!pm ? "bg-secondary" : "bg-secondary-light"}`}
              >
                <Text className="font-bold text-primary-dark">AM</Text>
              </Pressable>
              <Pressable
                onPress={() => setPm(true)}
                className={`flex-1 items-center py-3 rounded-xl ${pm ? "bg-secondary" : "bg-secondary-light"}`}
              >
                <Text className="font-bold text-primary-dark">PM</Text>
              </Pressable>
            </View>

            <View className="flex-row gap-3 mt-4">
              <Button title="Set time" small className="flex-1" onPress={confirm} />
              <Button title="Cancel" variant="outline" small className="flex-1" onPress={() => setOpen(false)} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}
