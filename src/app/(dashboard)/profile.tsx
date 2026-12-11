import { useState } from "react"
import { Pressable, Text, View } from "react-native"
import { useRouter } from "expo-router"
import { Screen, ScreenHeader, SectionHeader } from "@/components/ui/Screen"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { TextField } from "@/components/ui/TextField"
import { Icon, type IconName } from "@/components/ui/Icon"
import { ErrorBanner } from "@/components/ui/ErrorBanner"
import { Colors } from "@/constants/theme"
import { useAuth } from "@/hooks/useAuth"
import { useStudyData } from "@/hooks/useStudyData"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { logout, updateDisplayName } from "@/service/auth.service"
import { saveProfile } from "@/service/profile.service"
import { confirmAction } from "@/utils/confirm"
import { getErrorMessage } from "@/utils/errors"
import { hasErrors, type FieldErrors } from "@/utils/validation"
import { formatLongDate } from "@/utils/date"

type Field = "name" | "goal"

const InfoRow = ({ icon, label, value }: { icon: IconName; label: string; value: string }) => (
  <View className="flex-row items-center py-3">
    <View className="w-10 h-10 rounded-xl bg-primary-light items-center justify-center mr-3">
      <Icon name={icon} size={20} color={Colors.primary} />
    </View>
    <View className="flex-1">
      <Text className="text-xs font-semibold text-ink-soft">{label}</Text>
      <Text className="text-base text-ink font-semibold" numberOfLines={2}>
        {value}
      </Text>
    </View>
  </View>
)

const LinkRow = ({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    className="flex-row items-center bg-white rounded-2xl border border-line p-3.5 mb-2.5 active:opacity-80"
  >
    <View className="w-10 h-10 rounded-xl bg-secondary-light items-center justify-center mr-3">
      <Icon name={icon} size={20} color={Colors.primaryDark} />
    </View>
    <Text className="flex-1 text-base font-bold text-ink">{label}</Text>
    <Icon name="chevron-right" size={24} color={Colors.inkFaint} />
  </Pressable>
)

const ProfileScreen = () => {
  const router = useRouter()
  const { user, displayName, refreshUser } = useAuth()
  const { profile, subjects, exams, error } = useStudyData()
  const { showLoader, hideLoader } = useLoader()
  const { showSuccess, showError } = useToast()

  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(displayName)
  const [institution, setInstitution] = useState(profile.institution)
  const [program, setProgram] = useState(profile.program)
  const [goal, setGoal] = useState(String(profile.dailyGoalHours))
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const startEditing = () => {
    setName(displayName)
    setInstitution(profile.institution)
    setProgram(profile.program)
    setGoal(String(profile.dailyGoalHours))
    setErrors({})
    setFormError(null)
    setEditing(true)
  }

  const validate = () => {
    const next: FieldErrors<Field> = {}
    if (name.trim().length < 2) next.name = "Enter your full name."
    const goalValue = Number(goal.replace(",", "."))
    if (!Number.isFinite(goalValue) || goalValue < 0.5 || goalValue > 16)
      next.goal = "Enter a goal between 0.5 and 16 hours."
    setErrors(next)
    return !hasErrors(next)
  }

  const handleSave = async () => {
    setFormError(null)
    if (!validate()) return
    try {
      showLoader()
      if (name.trim() !== displayName) await updateDisplayName(name)
      await saveProfile({
        institution: institution.trim(),
        program: program.trim(),
        dailyGoalHours: Number(goal.replace(",", "."))
      })
      await refreshUser()
      setEditing(false)
      showSuccess("Profile updated")
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      hideLoader()
    }
  }

  const handleLogout = () =>
    confirmAction(
      "Log out?",
      "You'll need to sign in again to see your study plan.",
      async () => {
        try {
          showLoader()
          await logout()
          // The dashboard layout redirects to /login once Firebase reports the sign-out.
        } catch (err) {
          showError(getErrorMessage(err))
        } finally {
          hideLoader()
        }
      },
      "Log out"
    )

  const memberSince = user?.metadata.creationTime ? formatLongDate(new Date(user.metadata.creationTime)) : "-"

  return (
    <Screen>
      <ScreenHeader title="Profile" />
      <ErrorBanner message={error} />

      <View className="items-center mb-6">
        <View className="w-24 h-24 rounded-full bg-secondary items-center justify-center border-4 border-white">
          <Text className="text-primary-dark text-4xl font-extrabold">
            {(displayName.trim().charAt(0) || "S").toUpperCase()}
          </Text>
        </View>
        <Text className="text-2xl font-extrabold text-primary-dark mt-3">{displayName || "Student"}</Text>
        <Text className="text-sm text-ink-soft">{user?.email}</Text>
      </View>

      {editing ? (
        <Card>
          <ErrorBanner message={formError} />
          <TextField
            label="Full name"
            icon="person-outline"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            error={errors.name}
          />
          <TextField
            label="School or university"
            icon="school"
            value={institution}
            onChangeText={setInstitution}
            placeholder="e.g. Colombo University"
            autoCapitalize="words"
          />
          <TextField
            label="Course or year"
            icon="menu-book"
            value={program}
            onChangeText={setProgram}
            placeholder="e.g. BSc Computer Science, Year 2"
            autoCapitalize="words"
          />
          <TextField
            label="Daily study goal (hours)"
            icon="timer"
            value={goal}
            onChangeText={setGoal}
            keyboardType="decimal-pad"
            error={errors.goal}
          />
          <Button title="Save profile" icon="check" onPress={handleSave} />
          <Button title="Cancel" variant="ghost" onPress={() => setEditing(false)} className="mt-2" />
        </Card>
      ) : (
        <Card>
          <InfoRow icon="person-outline" label="Name" value={displayName || "Not set"} />
          <InfoRow icon="mail-outline" label="Email" value={user?.email ?? "-"} />
          <InfoRow icon="school" label="School or university" value={profile.institution || "Not set"} />
          <InfoRow icon="menu-book" label="Course or year" value={profile.program || "Not set"} />
          <InfoRow icon="timer" label="Daily study goal" value={`${profile.dailyGoalHours} hours`} />
          <InfoRow icon="event" label="Member since" value={memberSince} />
          <Button title="Edit profile" icon="edit" variant="outline" onPress={startEditing} className="mt-2" />
        </Card>
      )}

      <SectionHeader title="Manage" />
      <LinkRow
        icon="menu-book"
        label={`Subjects (${subjects.length})`}
        onPress={() => router.push("/subjects")}
      />
      <LinkRow icon="quiz" label={`Exams (${exams.length})`} onPress={() => router.push("/exams")} />

      <Button title="Log out" icon="logout" variant="danger" onPress={handleLogout} className="mt-6" />
    </Screen>
  )
}

export default ProfileScreen
