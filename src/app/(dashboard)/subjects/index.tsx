import { useRouter } from "expo-router"
import { Screen, ScreenHeader } from "@/components/ui/Screen"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorBanner } from "@/components/ui/ErrorBanner"
import { SubjectCard } from "@/components/SubjectCard"
import { useStudyData } from "@/hooks/useStudyData"
import { useGoBack } from "@/hooks/useGoBack"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { deleteSubject } from "@/service/subject.service"
import { confirmAction } from "@/utils/confirm"
import { getErrorMessage } from "@/utils/errors"
import type { Subject } from "@/types"

const SubjectsScreen = () => {
  const router = useRouter()
  const goBack = useGoBack()
  const { subjects, tasks, error } = useStudyData()
  const { showLoader, hideLoader } = useLoader()
  const { showSuccess, showError } = useToast()

  const openForm = (id?: string) =>
    router.push(id ? { pathname: "/subjects/form", params: { id } } : "/subjects/form")

  const handleDelete = (subject: Subject) =>
    confirmAction(
      `Delete ${subject.name}?`,
      "Existing tasks, study sessions and exams keep the subject name, but it will no longer appear in the subject list.",
      async () => {
        try {
          showLoader()
          await deleteSubject(subject.id)
          showSuccess("Subject deleted")
        } catch (err) {
          showError(getErrorMessage(err))
        } finally {
          hideLoader()
        }
      }
    )

  return (
    <Screen fab={{ label: "Add subject", onPress: () => openForm() }}>
      <ScreenHeader
        title="Subjects"
        subtitle={`${subjects.length} ${subjects.length === 1 ? "subject" : "subjects"}`}
        onBack={goBack}
      />
      <ErrorBanner message={error} />
      {subjects.length === 0 ? (
        <EmptyState
          icon="menu-book"
          title="No subjects yet"
          message="Add the subjects you study, then use them to organise tasks, study sessions and exams."
          actionLabel="Add your first subject"
          onAction={() => openForm()}
        />
      ) : (
        subjects.map((subject) => (
          <SubjectCard
            key={subject.id}
            subject={subject}
            taskCount={tasks.filter((t) => t.subjectId === subject.id).length}
            onEdit={() => openForm(subject.id)}
            onDelete={() => handleDelete(subject)}
          />
        ))
      )}
    </Screen>
  )
}

export default SubjectsScreen
