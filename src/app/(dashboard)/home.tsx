import { Pressable, Text, View } from "react-native"
import { useRouter, type Href } from "expo-router"
import { Screen, SectionHeader } from "@/components/ui/Screen"
import { StatCard } from "@/components/ui/StatCard"
import { ProgressBar } from "@/components/ui/ProgressBar"
import { ErrorBanner } from "@/components/ui/ErrorBanner"
import { Icon, type IconName } from "@/components/ui/Icon"
import { Button } from "@/components/ui/Button"
import { SessionCard } from "@/components/SessionCard"
import { DeadlineRow } from "@/components/DeadlineRow"
import { Colors } from "@/constants/theme"
import { useAuth } from "@/hooks/useAuth"
import { useProgress } from "@/hooks/useProgress"
import { useStudyData } from "@/hooks/useStudyData"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { deleteSession, setSessionCompleted } from "@/service/schedule.service"
import { getSessionsForDate, getUpcomingDeadlines, type Deadline } from "@/service/progress.service"
import { confirmAction } from "@/utils/confirm"
import { getErrorMessage } from "@/utils/errors"
import { formatDuration, formatLongDate, getGreeting, todayKey } from "@/utils/date"
import type { StudySession } from "@/types"

const QUICK_ACTIONS: { label: string; icon: IconName; href: Href }[] = [
  { label: "New task", icon: "add-task", href: "/tasks/form" },
  { label: "Study session", icon: "edit-calendar", href: "/schedule/form" },
  { label: "New exam", icon: "quiz", href: "/exams/form" },
  { label: "Subjects", icon: "menu-book", href: "/subjects" }
]

const HomeScreen = () => {
  const router = useRouter()
  const { displayName } = useAuth()
  const { tasks, sessions, exams, getSubject, error } = useStudyData()
  const { showLoader, hideLoader } = useLoader()
  const { showSuccess, showError } = useToast()
  const progress = useProgress()

  const firstName = displayName.trim().split(" ")[0] || "there"
  const todaySessions = getSessionsForDate(sessions, todayKey())
  const deadlines = getUpcomingDeadlines(tasks, exams, 5)
  const upcomingCount = getUpcomingDeadlines(tasks, exams, Number.MAX_SAFE_INTEGER).filter(
    (d) => d.daysLeft >= 0
  ).length

  const handleToggle = async (session: StudySession) => {
    try {
      await setSessionCompleted(session.id, !session.completed)
      if (!session.completed) showSuccess("Session marked as done")
    } catch (err) {
      showError(getErrorMessage(err))
    }
  }

  const handleDelete = (session: StudySession) =>
    confirmAction("Delete this session?", "It will be removed from your schedule.", async () => {
      try {
        showLoader()
        await deleteSession(session.id)
        showSuccess("Session deleted")
      } catch (err) {
        showError(getErrorMessage(err))
      } finally {
        hideLoader()
      }
    })

  const openDeadline = (d: Deadline) =>
    router.push({
      pathname: d.kind === "exam" ? "/exams/form" : "/tasks/form",
      params: { id: d.id }
    })

  const { today } = progress

  return (
    <Screen>
      <View className="flex-row items-center mb-5">
        <View className="flex-1">
          <Text className="text-3xl font-extrabold text-primary-dark" numberOfLines={1}>
            {getGreeting()}, {firstName}
          </Text>
          <Text className="text-sm text-ink-soft mt-0.5">{formatLongDate(new Date())}</Text>
        </View>
        <Pressable
          onPress={() => router.push("/profile")}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          className="w-12 h-12 rounded-full bg-secondary items-center justify-center active:opacity-80"
        >
          <Text className="text-primary-dark text-xl font-extrabold">
            {(displayName.trim().charAt(0) || "S").toUpperCase()}
          </Text>
        </Pressable>
      </View>

      <ErrorBanner message={error} />

      {/* Today's progress: the one bold block on the dashboard. */}
      <Pressable
        onPress={() => router.push("/progress")}
        accessibilityRole="button"
        accessibilityLabel={`Daily study progress ${today.percent} percent. Open progress`}
        className="bg-primary-dark rounded-[28px] p-5 active:opacity-90"
      >
        <Text className="text-white/70 text-sm font-semibold">Today&apos;s study progress</Text>
        <View className="flex-row items-end mt-1">
          <Text className="text-white text-6xl font-extrabold">{today.percent}</Text>
          <Text className="text-secondary text-3xl font-extrabold mb-2 ml-1">%</Text>
        </View>
        <View className="my-3">
          <ProgressBar percent={today.percent} tone="onDark" height={12} />
        </View>
        <Text className="text-white text-sm">
          {formatDuration(today.studiedMinutes)} studied of your {formatDuration(today.goalMinutes)} goal
        </Text>
        <Text className="text-white/70 text-sm mt-0.5">
          {today.sessionsTotal === 0
            ? "No sessions planned today"
            : `${today.sessionsDone} of ${today.sessionsTotal} sessions done`}
        </Text>
      </Pressable>

      <View className="flex-row gap-3 mt-3">
        <StatCard
          label="Total tasks"
          value={progress.totalTasks}
          icon="assignment"
          tone="light"
          onPress={() => router.push("/tasks")}
        />
        <StatCard
          label="Completed"
          value={progress.completedTasks}
          icon="check-circle"
          tone="green"
          onPress={() => router.push({ pathname: "/tasks", params: { filter: "completed" } })}
        />
      </View>
      <View className="flex-row gap-3 mt-3">
        <StatCard
          label="Pending"
          value={progress.pendingTasks}
          icon="pending-actions"
          tone="yellow"
          hint={progress.overdueTasks > 0 ? `${progress.overdueTasks} overdue` : undefined}
          onPress={() => router.push({ pathname: "/tasks", params: { filter: "pending" } })}
        />
        <StatCard
          label="Upcoming deadlines"
          value={upcomingCount}
          icon="event"
          tone="dark"
          onPress={() => router.push("/exams")}
        />
      </View>

      <SectionHeader title="Quick actions" />
      <View className="flex-row justify-between">
        {QUICK_ACTIONS.map((action) => (
          <Pressable
            key={action.label}
            onPress={() => router.push(action.href)}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            className="items-center active:opacity-80"
            style={{ width: "23%" }}
          >
            <View className="w-full aspect-square max-w-[76px] rounded-3xl bg-secondary-light border border-secondary items-center justify-center">
              <Icon name={action.icon} size={28} color={Colors.primaryDark} />
            </View>
            <Text className="text-xs font-bold text-ink text-center mt-2">{action.label}</Text>
          </Pressable>
        ))}
      </View>

      <SectionHeader
        title="Today's schedule"
        actionLabel="Full schedule"
        onAction={() => router.push("/schedule")}
      />
      {todaySessions.length === 0 ? (
        <View className="bg-white rounded-3xl border border-line p-5 items-center">
          <Text className="text-base font-bold text-ink">Nothing planned today</Text>
          <Text className="text-sm text-ink-soft text-center mt-1 mb-4">
            A short, focused session beats a long cram. Block out some time.
          </Text>
          <Button
            title="Plan a session"
            icon="add"
            small
            onPress={() => router.push({ pathname: "/schedule/form", params: { date: todayKey() } })}
          />
        </View>
      ) : (
        todaySessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            subjectColor={getSubject(session.subjectId)?.color}
            onToggle={() => handleToggle(session)}
            onEdit={() => router.push({ pathname: "/schedule/form", params: { id: session.id } })}
            onDelete={() => handleDelete(session)}
          />
        ))
      )}

      <SectionHeader
        title="Upcoming deadlines"
        actionLabel="All tasks"
        onAction={() => router.push({ pathname: "/tasks", params: { filter: "pending" } })}
      />
      {deadlines.length === 0 ? (
        <View className="bg-white rounded-3xl border border-line p-5 items-center">
          <Text className="text-base font-bold text-ink">No deadlines coming up</Text>
          <Text className="text-sm text-ink-soft text-center mt-1">
            Tasks with due dates and your exams will appear here.
          </Text>
        </View>
      ) : (
        deadlines.map((d) => (
          <DeadlineRow
            key={d.key}
            deadline={d}
            color={getSubject(d.subjectId)?.color}
            onPress={() => openDeadline(d)}
          />
        ))
      )}
    </Screen>
  )
}

export default HomeScreen
