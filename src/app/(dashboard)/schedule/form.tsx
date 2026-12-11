import { useState } from "react"
import { View } from "react-native"
import { useLocalSearchParams } from "expo-router"
import { FormScreen } from "@/components/ui/FormScreen"
import { TextField } from "@/components/ui/TextField"
import { DateField } from "@/components/ui/DateField"
import { TimeField } from "@/components/ui/TimeField"
import { SubjectPicker } from "@/components/ui/SubjectPicker"
import { NotFoundView } from "@/components/ui/NotFoundView"
import { useStudyData } from "@/hooks/useStudyData"
import { useGoBack } from "@/hooks/useGoBack"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { addSession, deleteSession, updateSession } from "@/service/schedule.service"
import { confirmAction } from "@/utils/confirm"
import { getErrorMessage } from "@/utils/errors"
import { hasErrors, type FieldErrors } from "@/utils/validation"
import { isValidDateKey, isValidTime, timeToMinutes, todayKey } from "@/utils/date"
import type { StudySession } from "@/types"

type Field = "subject" | "date" | "start" | "end"

const SessionForm = ({ existing, presetDate }: { existing?: StudySession; presetDate?: string }) => {
  const goBack = useGoBack()
  const { showLoader, hideLoader, isLoading } = useLoader()
  const { showSuccess } = useToast()

  const [subjectId, setSubjectId] = useState(existing?.subjectId ?? "")
  const [subjectName, setSubjectName] = useState(existing?.subjectName ?? "")
  const [date, setDate] = useState(
    existing?.date ?? (presetDate && isValidDateKey(presetDate) ? presetDate : todayKey())
  )
  const [startTime, setStartTime] = useState(existing?.startTime ?? "16:00")
  const [endTime, setEndTime] = useState(existing?.endTime ?? "17:00")
  const [notes, setNotes] = useState(existing?.notes ?? "")
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const validate = () => {
    const next: FieldErrors<Field> = {}
    if (!subjectId) next.subject = "Choose a subject."
    if (!isValidDateKey(date)) next.date = "Pick a date."
    if (!isValidTime(startTime)) next.start = "Set a start time."
    if (!isValidTime(endTime)) next.end = "Set an end time."
    else if (isValidTime(startTime) && timeToMinutes(endTime) <= timeToMinutes(startTime))
      next.end = "Must be after the start time."
    setErrors(next)
    return !hasErrors(next)
  }

  const handleSave = async () => {
    setFormError(null)
    if (!validate()) return
    const input = {
      subjectId,
      subjectName,
      date,
      startTime,
      endTime,
      notes: notes.trim(),
      completed: existing?.completed ?? false
    }
    try {
      showLoader()
      if (existing) await updateSession(existing.id, input)
      else await addSession(input)
      showSuccess(existing ? "Session updated" : "Session added")
      goBack()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      hideLoader()
    }
  }

  const handleDelete = () => {
    if (!existing) return
    confirmAction("Delete this session?", "It will be removed from your schedule.", async () => {
      try {
        showLoader()
        await deleteSession(existing.id)
        showSuccess("Session deleted")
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
      title={existing ? "Edit session" : "New study session"}
      subtitle="Block out time for focused study."
      submitLabel={existing ? "Save changes" : "Add session"}
      onSubmit={handleSave}
      onDelete={existing ? handleDelete : undefined}
      deleteLabel="Delete session"
      submitting={isLoading}
      error={formError}
    >
      <SubjectPicker
        value={subjectId}
        onChange={(s) => {
          setSubjectId(s.id)
          setSubjectName(s.name)
        }}
        error={errors.subject}
      />
      <DateField label="Date" value={date} onChange={setDate} error={errors.date} />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <TimeField label="Starts" value={startTime} onChange={setStartTime} error={errors.start} />
        </View>
        <View className="flex-1">
          <TimeField label="Ends" value={endTime} onChange={setEndTime} error={errors.end} />
        </View>
      </View>
      <TextField
        label="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
        placeholder="What will you cover in this session?"
        multiline
        maxLength={300}
      />
    </FormScreen>
  )
}

const SessionFormScreen = () => {
  const { id, date } = useLocalSearchParams<{ id?: string; date?: string }>()
  const { sessions } = useStudyData()
  const [existing] = useState(() => (id ? sessions.find((s) => s.id === id) : undefined))

  if (id && !existing) return <NotFoundView what="study session" />
  return <SessionForm existing={existing} presetDate={date} />
}

export default SessionFormScreen
