import { useState } from "react"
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
import { addExam, deleteExam, updateExam } from "@/service/exam.service"
import { confirmAction } from "@/utils/confirm"
import { getErrorMessage } from "@/utils/errors"
import { hasErrors, type FieldErrors } from "@/utils/validation"
import { isValidDateKey, isValidTime } from "@/utils/date"
import type { Exam } from "@/types"

type Field = "subject" | "date" | "time"

const ExamForm = ({ existing }: { existing?: Exam }) => {
  const goBack = useGoBack()
  const { showLoader, hideLoader, isLoading } = useLoader()
  const { showSuccess } = useToast()

  const [subjectId, setSubjectId] = useState(existing?.subjectId ?? "")
  const [subjectName, setSubjectName] = useState(existing?.subjectName ?? "")
  const [date, setDate] = useState(existing?.date ?? "")
  const [time, setTime] = useState(existing?.time ?? "09:00")
  const [description, setDescription] = useState(existing?.description ?? "")
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const validate = () => {
    const next: FieldErrors<Field> = {}
    if (!subjectId) next.subject = "Choose a subject."
    if (!isValidDateKey(date)) next.date = "Pick the exam date."
    if (!isValidTime(time)) next.time = "Set the exam time."
    setErrors(next)
    return !hasErrors(next)
  }

  const handleSave = async () => {
    setFormError(null)
    if (!validate()) return
    const input = { subjectId, subjectName, date, time, description: description.trim() }
    try {
      showLoader()
      if (existing) await updateExam(existing.id, input)
      else await addExam(input)
      showSuccess(existing ? "Exam updated" : "Exam added")
      goBack()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      hideLoader()
    }
  }

  const handleDelete = () => {
    if (!existing) return
    confirmAction("Delete this exam?", "It will be removed from your exam list.", async () => {
      try {
        showLoader()
        await deleteExam(existing.id)
        showSuccess("Exam deleted")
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
      title={existing ? "Edit exam" : "New exam"}
      subtitle="Add the date so you can count down to it."
      submitLabel={existing ? "Save changes" : "Add exam"}
      onSubmit={handleSave}
      onDelete={existing ? handleDelete : undefined}
      deleteLabel="Delete exam"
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
      <DateField label="Exam date" value={date} onChange={setDate} error={errors.date} />
      <TimeField label="Exam time" value={time} onChange={setTime} error={errors.time} />
      <TextField
        label="Description (optional)"
        value={description}
        onChangeText={setDescription}
        placeholder="Topics covered, room number, what to bring"
        multiline
        maxLength={300}
      />
    </FormScreen>
  )
}

const ExamFormScreen = () => {
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { exams } = useStudyData()
  const [existing] = useState(() => (id ? exams.find((e) => e.id === id) : undefined))

  if (id && !existing) return <NotFoundView what="exam" />
  return <ExamForm existing={existing} />
}

export default ExamFormScreen
