import { useState } from "react"
import { useLocalSearchParams } from "expo-router"
import { FormScreen } from "@/components/ui/FormScreen"
import { TextField } from "@/components/ui/TextField"
import { ChipSelect } from "@/components/ui/ChipSelect"
import { DateField } from "@/components/ui/DateField"
import { SubjectPicker } from "@/components/ui/SubjectPicker"
import { NotFoundView } from "@/components/ui/NotFoundView"
import { PRIORITIES, STATUSES } from "@/constants/theme"
import { useStudyData } from "@/hooks/useStudyData"
import { useGoBack } from "@/hooks/useGoBack"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { addTask, deleteTask, updateTask } from "@/service/task.service"
import { confirmAction } from "@/utils/confirm"
import { getErrorMessage } from "@/utils/errors"
import { hasErrors, type FieldErrors } from "@/utils/validation"
import { isValidDateKey, todayKey } from "@/utils/date"
import type { Task, TaskInput, TaskPriority, TaskStatus } from "@/types"

type Field = "title" | "subject" | "dueDate"

const TaskForm = ({ existing }: { existing?: Task }) => {
  const goBack = useGoBack()
  const { showLoader, hideLoader, isLoading } = useLoader()
  const { showSuccess } = useToast()

  const [title, setTitle] = useState(existing?.title ?? "")
  const [description, setDescription] = useState(existing?.description ?? "")
  const [subjectId, setSubjectId] = useState(existing?.subjectId ?? "")
  const [subjectName, setSubjectName] = useState(existing?.subjectName ?? "")
  const [dueDate, setDueDate] = useState(existing?.dueDate ?? todayKey())
  const [priority, setPriority] = useState<TaskPriority>(existing?.priority ?? "medium")
  const [status, setStatus] = useState<TaskStatus>(existing?.status ?? "pending")
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const validate = () => {
    const next: FieldErrors<Field> = {}
    if (!title.trim()) next.title = "Give your task a title."
    if (!subjectId) next.subject = "Choose a subject."
    if (!isValidDateKey(dueDate)) next.dueDate = "Pick a due date."
    setErrors(next)
    return !hasErrors(next)
  }

  const handleSave = async () => {
    setFormError(null)
    if (!validate()) return
    const input: TaskInput = {
      title: title.trim(),
      description: description.trim(),
      subjectId,
      subjectName,
      dueDate,
      priority,
      status
    }
    try {
      showLoader()
      if (existing) await updateTask(existing.id, input, existing)
      else await addTask(input)
      showSuccess(existing ? "Task updated" : "Task added")
      goBack()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      hideLoader()
    }
  }

  const handleDelete = () => {
    if (!existing) return
    confirmAction("Delete this task?", `"${existing.title}" will be removed permanently.`, async () => {
      try {
        showLoader()
        await deleteTask(existing.id)
        showSuccess("Task deleted")
        goBack()
      } catch (err) {
        setFormError(getErrorMessage(err))
      } finally {
        hideLoader()
      }
    })
  }

  return (
    <FormScreen
      title={existing ? "Edit task" : "New task"}
      subtitle="What do you need to get done?"
      submitLabel={existing ? "Save changes" : "Add task"}
      onSubmit={handleSave}
      onDelete={existing ? handleDelete : undefined}
      deleteLabel="Delete task"
      submitting={isLoading}
      error={formError}
    >
      <TextField
        label="Task title"
        icon="edit"
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Finish chapter 4 exercises"
        maxLength={100}
        error={errors.title}
      />
      <TextField
        label="Description (optional)"
        value={description}
        onChangeText={setDescription}
        placeholder="Add details, page numbers or links"
        multiline
        maxLength={500}
      />
      <SubjectPicker
        value={subjectId}
        onChange={(s) => {
          setSubjectId(s.id)
          setSubjectName(s.name)
        }}
        error={errors.subject}
      />
      <DateField label="Due date" value={dueDate} onChange={setDueDate} error={errors.dueDate} />
      <ChipSelect
        label="Priority"
        value={priority}
        onChange={setPriority}
        options={PRIORITIES.map((p) => ({ value: p.value, label: p.label }))}
      />
      <ChipSelect label="Status" value={status} onChange={setStatus} options={STATUSES} />
    </FormScreen>
  )
}

const TaskFormScreen = () => {
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { tasks } = useStudyData()
  const [existing] = useState(() => (id ? tasks.find((t) => t.id === id) : undefined))

  if (id && !existing) return <NotFoundView what="task" />
  return <TaskForm existing={existing} />
}

export default TaskFormScreen
