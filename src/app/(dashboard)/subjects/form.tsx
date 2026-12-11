import { useState } from "react"
import { Pressable, Text, View } from "react-native"
import { useLocalSearchParams } from "expo-router"
import { FormScreen } from "@/components/ui/FormScreen"
import { TextField } from "@/components/ui/TextField"
import { Icon } from "@/components/ui/Icon"
import { NotFoundView } from "@/components/ui/NotFoundView"
import { Colors, DEFAULT_SUBJECT_COLOR, SUBJECT_COLORS } from "@/constants/theme"
import { useStudyData } from "@/hooks/useStudyData"
import { useGoBack } from "@/hooks/useGoBack"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { addSubject, deleteSubject, updateSubject } from "@/service/subject.service"
import { confirmAction } from "@/utils/confirm"
import { getErrorMessage } from "@/utils/errors"
import { hasErrors, type FieldErrors } from "@/utils/validation"
import type { Subject } from "@/types"

type Field = "name"

const SubjectForm = ({ existing }: { existing?: Subject }) => {
  const goBack = useGoBack()
  const { subjects } = useStudyData()
  const { showLoader, hideLoader, isLoading } = useLoader()
  const { showSuccess } = useToast()

  const [name, setName] = useState(existing?.name ?? "")
  const [description, setDescription] = useState(existing?.description ?? "")
  const [color, setColor] = useState(existing?.color ?? DEFAULT_SUBJECT_COLOR)
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const validate = () => {
    const next: FieldErrors<Field> = {}
    const trimmed = name.trim()
    if (!trimmed) next.name = "Enter a subject name."
    else if (
      subjects.some((s) => s.id !== existing?.id && s.name.toLowerCase() === trimmed.toLowerCase())
    )
      next.name = "You already have a subject with this name."
    setErrors(next)
    return !hasErrors(next)
  }

  const handleSave = async () => {
    setFormError(null)
    if (!validate()) return
    const input = { name: name.trim(), description: description.trim(), color }
    try {
      showLoader()
      if (existing) await updateSubject(existing.id, input)
      else await addSubject(input)
      showSuccess(existing ? "Subject updated" : "Subject added")
      goBack()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      hideLoader()
    }
  }

  const handleDelete = () => {
    if (!existing) return
    confirmAction(
      `Delete ${existing.name}?`,
      "Existing tasks, study sessions and exams keep the subject name.",
      async () => {
        try {
          showLoader()
          await deleteSubject(existing.id)
          showSuccess("Subject deleted")
          goBack()
        } catch (err) {
          setFormError(getErrorMessage(err))
        } finally {
          hideLoader()
        }
      }
    )
  }

  return (
    <FormScreen
      title={existing ? "Edit subject" : "New subject"}
      subtitle="Subjects organise your tasks, sessions and exams."
      submitLabel={existing ? "Save changes" : "Add subject"}
      onSubmit={handleSave}
      onDelete={existing ? handleDelete : undefined}
      deleteLabel="Delete subject"
      submitting={isLoading}
      error={formError}
    >
      <TextField
        label="Subject name"
        icon="menu-book"
        value={name}
        onChangeText={setName}
        placeholder="e.g. Mathematics"
        autoCapitalize="words"
        maxLength={50}
        error={errors.name}
      />
      <TextField
        label="Description (optional)"
        value={description}
        onChangeText={setDescription}
        placeholder="What is this subject about?"
        multiline
        maxLength={300}
      />
      <View className="mb-4">
        <Text className="text-sm font-semibold text-ink mb-2">Colour</Text>
        <View className="flex-row flex-wrap gap-3">
          {SUBJECT_COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              accessibilityRole="radio"
              accessibilityLabel={`Colour ${c}`}
              accessibilityState={{ selected: color === c }}
              className={`w-11 h-11 rounded-full items-center justify-center ${
                color === c ? "border-4 border-secondary" : ""
              }`}
              style={{ backgroundColor: c }}
            >
              {color === c && <Icon name="check" size={20} color={Colors.white} />}
            </Pressable>
          ))}
        </View>
      </View>
    </FormScreen>
  )
}

const SubjectFormScreen = () => {
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { subjects } = useStudyData()
  // Frozen at mount so the form doesn't flash "not found" while its own delete syncs.
  const [existing] = useState(() => (id ? subjects.find((s) => s.id === id) : undefined))

  if (id && !existing) return <NotFoundView what="subject" />
  return <SubjectForm existing={existing} />
}

export default SubjectFormScreen
