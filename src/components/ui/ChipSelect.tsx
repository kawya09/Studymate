import { Pressable, Text, View } from "react-native"

interface ChipSelectProps<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  error?: string
}

/** Single-choice chips (priority, status...). */
export function ChipSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  error
}: ChipSelectProps<T>) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-semibold text-ink mb-1.5">{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => {
          const selected = option.value === value
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              className={`px-4 py-2.5 rounded-full border active:opacity-80 ${
                selected ? "bg-primary border-primary" : "bg-white border-line"
              }`}
            >
              <Text className={`font-semibold text-sm ${selected ? "text-white" : "text-ink"}`}>
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
      {error ? <Text className="text-danger text-xs font-medium mt-1.5">{error}</Text> : null}
    </View>
  )
}
