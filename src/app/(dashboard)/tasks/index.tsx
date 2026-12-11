import { useState } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Screen, ScreenHeader } from "@/components/ui/Screen"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorBanner } from "@/components/ui/ErrorBanner"
import { SegmentedTabs } from "@/components/ui/SegmentedTabs"
import { TaskCard } from "@/components/TaskCard"
import { useStudyData } from "@/hooks/useStudyData"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { deleteTask, setTaskStatus } from "@/service/task.service"
import { confirmAction } from "@/utils/confirm"
import { getErrorMessage } from "@/utils/errors"
import type { Task } from "@/types"

type Filter = "all" | "pending" | "completed"

const TasksScreen = () => {
  const router = useRouter()
  const params = useLocalSearchParams<{ filter?: string }>()
  const { tasks, getSubject, error } = useStudyData()
  const { showLoader, hideLoader } = useLoader()
  const { showSuccess, showError } = useToast()

  const [filter, setFilter] = useState<Filter>(
    params.filter === "pending" || params.filter === "completed" ? params.filter : "all"
  )

  const pending = tasks.filter((t) => t.status === "pending").length
  const completed = tasks.length - pending
  const visible = tasks.filter((t) => filter === "all" || t.status === filter)

  const openForm = (id?: string) =>
    router.push(id ? { pathname: "/tasks/form", params: { id } } : "/tasks/form")

  const handleToggle = async (task: Task) => {
    const next = task.status === "completed" ? "pending" : "completed"
    try {
      await setTaskStatus(task.id, next)
      showSuccess(next === "completed" ? "Task completed. Nice work!" : "Task moved back to pending")
    } catch (err) {
      showError(getErrorMessage(err))
    }
  }

  const handleDelete = (task: Task) =>
    confirmAction("Delete this task?", `"${task.title}" will be removed permanently.`, async () => {
      try {
        showLoader()
        await deleteTask(task.id)
        showSuccess("Task deleted")
      } catch (err) {
        showError(getErrorMessage(err))
      } finally {
        hideLoader()
      }
    })

  return (
    <Screen fab={{ label: "New task", onPress: () => openForm() }}>
      <ScreenHeader title="Tasks" subtitle={`${pending} pending, ${completed} completed`} />
      <ErrorBanner message={error} />
      <SegmentedTabs
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: `All (${tasks.length})` },
          { value: "pending", label: `Pending (${pending})` },
          { value: "completed", label: `Done (${completed})` }
        ]}
      />

      {visible.length === 0 ? (
        tasks.length === 0 ? (
          <EmptyState
            icon="assignment"
            title="No tasks yet"
            message="Add assignments, readings and revision goals so nothing slips past you."
            actionLabel="Add your first task"
            onAction={() => openForm()}
          />
        ) : (
          <EmptyState
            icon={filter === "pending" ? "celebration" : "hourglass-empty"}
            title={filter === "pending" ? "Nothing pending" : "No completed tasks yet"}
            message={
              filter === "pending"
                ? "You're all caught up. Enjoy the break or plan what's next."
                : "Finish a task and it will show up here."
            }
          />
        )
      ) : (
        visible.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            subjectColor={getSubject(task.subjectId)?.color}
            onToggle={() => handleToggle(task)}
            onEdit={() => openForm(task.id)}
            onDelete={() => handleDelete(task)}
          />
        ))
      )}
    </Screen>
  )
}

export default TasksScreen
