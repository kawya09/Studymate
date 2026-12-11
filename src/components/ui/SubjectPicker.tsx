import { Pressable, Text, View } from "react-native"
import { useRouter } from "expo-router"
import type { Subject } from "@/types"
import { useStudyData } from "@/hooks/useStudyData"
import { Button } from "./Button"
import { Colors } from "@/constants/theme"

interface SubjectPickerProps {
  value: string
  onChange: (subject: Subject) => void
  error?: string
}

export const SubjectPicker = ({ value, onChange, error }: SubjectPickerProps) => {
  const router = useRouter()
  const { subjects } = useStudyData()

  return (
    <View className="mb-4">
      <Text className="text-sm font-semibold text-ink mb-1.5">Subject</Text>
      {subjects.length === 0 ? (
        <View className="bg-secondary-light rounded-2xl p-4">
          <Text className="text-sm text-ink mb-3">
            You haven&apos;t added any subjects yet. Create one first, then come back to pick it.
          </Text>
          <Button
            title="Add a subject"
            icon="add"
            variant="secondary"
            small
            onPress={() => router.push("/subjects/form")}
          />
        </View>
      ) : (
        <View className="flex-row flex-wrap gap-2">
          {subjects.map((subject) => {
            const selected = subject.id === value
            return (
              <Pressable
                key={subject.id}
                onPress={() => onChange(subject)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                className={`flex-row items-center px-3.5 py-2.5 rounded-full border active:opacity-80 ${
                  selected ? "bg-primary border-primary" : "bg-white border-line"
                }`}
              >
                <View
                  className="w-2.5 h-2.5 rounded-full mr-2"
                  style={{ backgroundColor: selected ? Colors.secondary : subject.color }}
                />
                <Text className={`font-semibold text-sm ${selected ? "text-white" : "text-ink"}`}>
                  {subject.name}
                </Text>
              </Pressable>
            )
          })}
        </View>
      )}
      {error ? <Text className="text-danger text-xs font-medium mt-1.5">{error}</Text> : null}
    </View>
  )
}
