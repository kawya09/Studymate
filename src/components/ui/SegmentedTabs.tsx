import { Pressable, Text, View } from "react-native"

interface SegmentedTabsProps<T extends string> {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

export function SegmentedTabs<T extends string>({ options, value, onChange }: SegmentedTabsProps<T>) {
  return (
    <View className="flex-row bg-primary-light rounded-2xl p-1 mb-4">
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            className={`flex-1 items-center py-2.5 rounded-xl ${selected ? "bg-primary" : ""}`}
          >
            <Text className={`text-sm font-bold ${selected ? "text-white" : "text-primary-dark"}`}>
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
