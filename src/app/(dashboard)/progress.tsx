import { Text, View } from "react-native"
import { useRouter } from "expo-router"
import { Screen, ScreenHeader, SectionHeader } from "@/components/ui/Screen"
import { Card } from "@/components/ui/Card"
import { StatCard } from "@/components/ui/StatCard"
import { ProgressBar } from "@/components/ui/ProgressBar"
import { WeeklyChart } from "@/components/ui/WeeklyChart"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorBanner } from "@/components/ui/ErrorBanner"
import { useProgress } from "@/hooks/useProgress"
import { useStudyData } from "@/hooks/useStudyData"
import { formatDuration, formatHours } from "@/utils/date"

const ProgressScreen = () => {
  const router = useRouter()
  const { tasks, sessions, error } = useStudyData()
  const progress = useProgress()
  const { today, week } = progress

  const hasData = tasks.length > 0 || sessions.length > 0

  return (
    <Screen>
      <ScreenHeader title="Progress" subtitle="Calculated from your tasks and study sessions" />
      <ErrorBanner message={error} />

      {!hasData ? (
        <EmptyState
          icon="insights"
          title="Nothing to measure yet"
          message="Add a few tasks or study sessions and your progress will show up here."
          actionLabel="Add a task"
          onAction={() => router.push("/tasks/form")}
        />
      ) : (
        <>
          <View className="bg-primary-dark rounded-[28px] p-5">
            <Text className="text-white/70 text-sm font-semibold">Task completion</Text>
            <View className="flex-row items-end mt-1">
              <Text className="text-white text-6xl font-extrabold">{progress.completionPercent}</Text>
              <Text className="text-secondary text-3xl font-extrabold mb-2 ml-1">%</Text>
            </View>
            <View className="my-3">
              <ProgressBar percent={progress.completionPercent} tone="onDark" height={12} />
            </View>
            <Text className="text-white text-sm">
              {progress.completedTasks} of {progress.totalTasks} tasks completed
            </Text>
          </View>

          <View className="flex-row gap-3 mt-3">
            <StatCard label="Completed tasks" value={progress.completedTasks} icon="check-circle" tone="green" />
            <StatCard label="Pending tasks" value={progress.pendingTasks} icon="pending-actions" tone="yellow" />
          </View>
          <View className="flex-row gap-3 mt-3">
            <StatCard
              label="Hours studied"
              value={formatHours(progress.totalStudiedMinutes)}
              icon="timer"
              tone="light"
              hint={`${formatHours(progress.totalPlannedMinutes)}h planned in total`}
            />
            <StatCard
              label="Overdue tasks"
              value={progress.overdueTasks}
              icon="warning-amber"
              tone="light"
            />
          </View>

          <SectionHeader title="Today" />
          <Card>
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-base font-bold text-ink">Daily study goal</Text>
              <Text className="text-base font-extrabold text-primary">{today.percent}%</Text>
            </View>
            <ProgressBar percent={today.percent} />
            <Text className="text-sm text-ink-soft mt-2.5">
              {formatDuration(today.studiedMinutes)} studied of {formatDuration(today.goalMinutes)}
              {today.sessionsTotal > 0
                ? `. ${today.sessionsDone} of ${today.sessionsTotal} planned sessions done.`
                : ". No sessions planned today."}
            </Text>
          </Card>

          <SectionHeader title="This week" />
          <Card>
            <WeeklyChart days={week.days} />
            <View className="flex-row items-center mt-4 mb-2 justify-between">
              <Text className="text-base font-bold text-ink">Planned sessions completed</Text>
              <Text className="text-base font-extrabold text-primary">{week.percent}%</Text>
            </View>
            <ProgressBar percent={week.percent} tone="yellow" color="#E6A700" />
            <Text className="text-sm text-ink-soft mt-2.5">
              {formatDuration(week.studiedMinutes)} studied of {formatDuration(week.plannedMinutes)} planned
            </Text>
            <Text className="text-xs text-ink-faint mt-1">
              Mark a session as done on the Schedule tab to count it as study time.
            </Text>
          </Card>

          <SectionHeader title="By subject" />
          {progress.subjects.length === 0 ? (
            <Card>
              <Text className="text-sm text-ink-soft">
                Add subjects and assign tasks to them to see subject-by-subject progress.
              </Text>
            </Card>
          ) : (
            progress.subjects.map((subject) => (
              <Card key={subject.subjectId} className="mb-3">
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center flex-1 mr-3">
                    <View className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: subject.color }} />
                    <Text className="text-base font-bold text-ink flex-1" numberOfLines={1}>
                      {subject.name}
                    </Text>
                  </View>
                  <Text className="text-sm font-extrabold text-primary-dark">
                    {subject.totalTasks === 0 ? "No tasks" : `${subject.percent}%`}
                  </Text>
                </View>
                <ProgressBar percent={subject.percent} color={subject.color} />
                <View className="flex-row justify-between mt-2.5">
                  <Text className="text-xs text-ink-soft">
                    {subject.completedTasks} of {subject.totalTasks} tasks done
                  </Text>
                  <Text className="text-xs font-semibold text-ink-soft">
                    {formatDuration(subject.studiedMinutes)} studied
                  </Text>
                </View>
              </Card>
            ))
          )}
        </>
      )}
    </Screen>
  )
}

export default ProgressScreen
