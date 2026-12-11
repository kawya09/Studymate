import { useState } from "react"
import { Pressable, Text, View } from "react-native"
import { useRouter } from "expo-router"
import { Screen, ScreenHeader } from "@/components/ui/Screen"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorBanner } from "@/components/ui/ErrorBanner"
import { Icon } from "@/components/ui/Icon"
import { SegmentedTabs } from "@/components/ui/SegmentedTabs"
import { SessionCard } from "@/components/SessionCard"
import { Colors } from "@/constants/theme"
import { useStudyData } from "@/hooks/useStudyData"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { deleteSession, setSessionCompleted } from "@/service/schedule.service"
import { getSessionsForDate } from "@/service/progress.service"
import { confirmAction } from "@/utils/confirm"
import { getErrorMessage } from "@/utils/errors"
import {
  addDays,
  formatDuration,
  formatLongDate,
  formatShortDate,
  getDayInitial,
  getMonthName,
  getWeekDays,
  minutesBetween,
  parseDateKey,
  toDateKey,
  todayKey
} from "@/utils/date"
import type { StudySession } from "@/types"

type Mode = "day" | "week"

const ScheduleScreen = () => {
  const router = useRouter()
  const { sessions, getSubject, error } = useStudyData()
  const { showLoader, hideLoader } = useLoader()
  const { showSuccess, showError } = useToast()

  const [mode, setMode] = useState<Mode>("day")
  const [selected, setSelected] = useState(todayKey())

  const selectedDate = parseDateKey(selected)
  const weekDays = getWeekDays(selectedDate)
  const today = todayKey()
  const daySessions = getSessionsForDate(sessions, selected)
  const dayMinutes = daySessions.reduce((sum, s) => sum + minutesBetween(s.startTime, s.endTime), 0)

  const first = weekDays[0]
  const last = weekDays[6]
  const weekLabel =
    first.getMonth() === last.getMonth()
      ? `${first.getDate()} - ${last.getDate()} ${getMonthName(first.getMonth())} ${last.getFullYear()}`
      : `${first.getDate()} ${getMonthName(first.getMonth()).slice(0, 3)} - ${last.getDate()} ${getMonthName(last.getMonth()).slice(0, 3)} ${last.getFullYear()}`

  const openForm = (params?: { id?: string; date?: string }) =>
    router.push({ pathname: "/schedule/form", params: params ?? {} })

  const handleToggle = async (session: StudySession) => {
    try {
      await setSessionCompleted(session.id, !session.completed)
      if (!session.completed) showSuccess("Session marked as done")
    } catch (err) {
      showError(getErrorMessage(err))
    }
  }

  const handleDelete = (session: StudySession) =>
    confirmAction(
      "Delete this session?",
      `${session.subjectName} on ${formatShortDate(session.date)} will be removed.`,
      async () => {
        try {
          showLoader()
          await deleteSession(session.id)
          showSuccess("Session deleted")
        } catch (err) {
          showError(getErrorMessage(err))
        } finally {
          hideLoader()
        }
      }
    )

  const renderSession = (session: StudySession) => (
    <SessionCard
      key={session.id}
      session={session}
      subjectColor={getSubject(session.subjectId)?.color}
      onToggle={() => handleToggle(session)}
      onEdit={() => openForm({ id: session.id })}
      onDelete={() => handleDelete(session)}
    />
  )

  return (
    <Screen fab={{ label: "Add session", onPress: () => openForm({ date: selected }) }}>
      <ScreenHeader title="Schedule" subtitle="Plan when you'll study" />
      <ErrorBanner message={error} />

      <SegmentedTabs
        value={mode}
        onChange={setMode}
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" }
        ]}
      />

      <View className="flex-row items-center justify-between mb-3">
        <Pressable
          onPress={() => setSelected(toDateKey(addDays(selectedDate, -7)))}
          accessibilityLabel="Previous week"
          className="w-10 h-10 rounded-xl bg-white border border-line items-center justify-center active:opacity-70"
        >
          <Icon name="chevron-left" size={24} color={Colors.primaryDark} />
        </Pressable>
        <Pressable onPress={() => setSelected(today)} accessibilityLabel="Jump to today" className="items-center">
          <Text className="text-base font-extrabold text-primary-dark">{weekLabel}</Text>
          {selected !== today && <Text className="text-xs font-bold text-primary">Back to today</Text>}
        </Pressable>
        <Pressable
          onPress={() => setSelected(toDateKey(addDays(selectedDate, 7)))}
          accessibilityLabel="Next week"
          className="w-10 h-10 rounded-xl bg-white border border-line items-center justify-center active:opacity-70"
        >
          <Icon name="chevron-right" size={24} color={Colors.primaryDark} />
        </Pressable>
      </View>

      <View className="flex-row gap-1.5 mb-5">
        {weekDays.map((d) => {
          const key = toDateKey(d)
          const isSelected = mode === "day" && key === selected
          const count = sessions.filter((s) => s.date === key).length
          return (
            <Pressable
              key={key}
              onPress={() => {
                setSelected(key)
                setMode("day")
              }}
              accessibilityRole="button"
              accessibilityLabel={`${formatLongDate(d)}, ${count} sessions`}
              accessibilityState={{ selected: isSelected }}
              className={`flex-1 items-center py-2.5 rounded-2xl border active:opacity-80 ${
                isSelected
                  ? "bg-primary border-primary"
                  : key === today
                    ? "bg-secondary-light border-secondary"
                    : "bg-white border-line"
              }`}
            >
              <Text className={`text-xs font-semibold ${isSelected ? "text-white/80" : "text-ink-soft"}`}>
                {getDayInitial(d)}
              </Text>
              <Text className={`text-lg font-extrabold ${isSelected ? "text-white" : "text-ink"}`}>
                {d.getDate()}
              </Text>
              <View
                className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                  count === 0 ? "bg-transparent" : isSelected ? "bg-secondary" : "bg-primary"
                }`}
              />
            </Pressable>
          )
        })}
      </View>

      {mode === "day" ? (
        <>
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-bold text-ink">{formatLongDate(selectedDate)}</Text>
            {daySessions.length > 0 && (
              <Text className="text-sm font-semibold text-primary">{formatDuration(dayMinutes)} planned</Text>
            )}
          </View>
          {daySessions.length === 0 ? (
            <EmptyState
              icon="event-available"
              title="Nothing planned"
              message={
                selected === today
                  ? "You have no study sessions today. Add one to stay on track."
                  : "No study sessions on this day yet."
              }
              actionLabel="Add a session"
              onAction={() => openForm({ date: selected })}
            />
          ) : (
            daySessions.map(renderSession)
          )}
        </>
      ) : (
        weekDays.map((d) => {
          const key = toDateKey(d)
          const list = getSessionsForDate(sessions, key)
          return (
            <View key={key} className="mb-4">
              <View className="flex-row items-center justify-between mb-2">
                <Text className={`text-base font-bold ${key === today ? "text-primary" : "text-ink"}`}>
                  {formatShortDate(key)}
                  {key === today ? "  (today)" : ""}
                </Text>
                <Pressable
                  onPress={() => openForm({ date: key })}
                  hitSlop={8}
                  accessibilityLabel={`Add session on ${formatShortDate(key)}`}
                >
                  <Icon name="add-circle-outline" size={24} color={Colors.primary} />
                </Pressable>
              </View>
              {list.length === 0 ? (
                <View className="rounded-2xl border border-dashed border-line px-4 py-3">
                  <Text className="text-sm text-ink-faint">No sessions</Text>
                </View>
              ) : (
                list.map(renderSession)
              )}
            </View>
          )
        })
      )}
    </Screen>
  )
}

export default ScheduleScreen
