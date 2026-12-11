import { useRouter } from "expo-router"
import { Screen, ScreenHeader, SectionHeader } from "@/components/ui/Screen"
import { EmptyState } from "@/components/ui/EmptyState"
import { ErrorBanner } from "@/components/ui/ErrorBanner"
import { ExamCard } from "@/components/ExamCard"
import { useStudyData } from "@/hooks/useStudyData"
import { useGoBack } from "@/hooks/useGoBack"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { deleteExam } from "@/service/exam.service"
import { confirmAction } from "@/utils/confirm"
import { getErrorMessage } from "@/utils/errors"
import { daysUntil, formatShortDate } from "@/utils/date"
import type { Exam } from "@/types"

const ExamsScreen = () => {
  const router = useRouter()
  const goBack = useGoBack()
  const { exams, getSubject, error } = useStudyData()
  const { showLoader, hideLoader } = useLoader()
  const { showSuccess, showError } = useToast()

  const upcoming = exams.filter((e) => daysUntil(e.date) >= 0)
  // Most recent first for past exams.
  const past = exams.filter((e) => daysUntil(e.date) < 0).reverse()

  const openForm = (id?: string) =>
    router.push(id ? { pathname: "/exams/form", params: { id } } : "/exams/form")

  const handleDelete = (exam: Exam) =>
    confirmAction(
      "Delete this exam?",
      `${exam.subjectName} on ${formatShortDate(exam.date, true)} will be removed.`,
      async () => {
        try {
          showLoader()
          await deleteExam(exam.id)
          showSuccess("Exam deleted")
        } catch (err) {
          showError(getErrorMessage(err))
        } finally {
          hideLoader()
        }
      }
    )

  const renderExam = (exam: Exam) => (
    <ExamCard
      key={exam.id}
      exam={exam}
      subjectColor={getSubject(exam.subjectId)?.color}
      onEdit={() => openForm(exam.id)}
      onDelete={() => handleDelete(exam)}
    />
  )

  return (
    <Screen fab={{ label: "Add exam", onPress: () => openForm() }}>
      <ScreenHeader
        title="Exams"
        subtitle={upcoming.length === 0 ? "No upcoming exams" : `${upcoming.length} upcoming`}
        onBack={goBack}
      />
      <ErrorBanner message={error} />

      {exams.length === 0 ? (
        <EmptyState
          icon="quiz"
          title="No exams scheduled"
          message="Add your exam dates and StudyMate will count down the days for you."
          actionLabel="Add an exam"
          onAction={() => openForm()}
        />
      ) : (
        <>
          {upcoming.length === 0 ? (
            <EmptyState
              icon="event-available"
              title="No upcoming exams"
              message="You're clear for now. Add the next one when it's announced."
            />
          ) : (
            upcoming.map(renderExam)
          )}
          {past.length > 0 && (
            <>
              <SectionHeader title="Past exams" />
              {past.map(renderExam)}
            </>
          )}
        </>
      )}
    </Screen>
  )
}

export default ExamsScreen
