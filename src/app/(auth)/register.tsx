import { useState } from "react"
import { Pressable, Text, View } from "react-native"
import { useRouter } from "expo-router"
import { AuthShell } from "@/components/AuthShell"
import { Button } from "@/components/ui/Button"
import { TextField } from "@/components/ui/TextField"
import { ErrorBanner } from "@/components/ui/ErrorBanner"
import { register } from "@/service/auth.service"
import { useAuth } from "@/hooks/useAuth"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { getErrorMessage } from "@/utils/errors"
import { hasErrors, isValidEmail, type FieldErrors } from "@/utils/validation"

type Field = "name" | "email" | "password" | "confirm"

const RegisterScreen = () => {
  const router = useRouter()
  const { refreshUser } = useAuth()
  const { showLoader, hideLoader } = useLoader()
  const { showSuccess } = useToast()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [conPassword, setConPassword] = useState("")
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const validate = () => {
    const next: FieldErrors<Field> = {}
    if (name.trim().length < 2) next.name = "Enter your full name."
    if (!email.trim()) next.email = "Enter your email address."
    else if (!isValidEmail(email)) next.email = "That email address doesn't look right."
    if (password.length < 6) next.password = "Use at least 6 characters."
    if (!conPassword) next.confirm = "Confirm your password."
    else if (conPassword !== password) next.confirm = "The passwords don't match."
    setErrors(next)
    return !hasErrors(next)
  }

  const handleRegister = async () => {
    setFormError(null)
    if (!validate()) return
    try {
      showLoader()
      await register(name, email, password)
      await refreshUser()
      showSuccess("Account created. Welcome to StudyMate!")
    } catch (err) {
      setFormError(getErrorMessage(err, "We couldn't create your account. Please try again."))
    } finally {
      hideLoader()
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Set up StudyMate in a minute and start planning your study time.">
      <ErrorBanner message={formError} />
      <TextField
        label="Full name"
        icon="person-outline"
        value={name}
        onChangeText={setName}
        placeholder="Your full name"
        autoCapitalize="words"
        autoComplete="name"
        returnKeyType="next"
        error={errors.name}
      />
      <TextField
        label="Email"
        icon="mail-outline"
        value={email}
        onChangeText={setEmail}
        placeholder="you@school.edu"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        returnKeyType="next"
        error={errors.email}
      />
      <TextField
        label="Password"
        icon="lock-outline"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 6 characters"
        secure
        autoCapitalize="none"
        returnKeyType="next"
        error={errors.password}
      />
      <TextField
        label="Confirm password"
        icon="lock-outline"
        value={conPassword}
        onChangeText={setConPassword}
        placeholder="Type your password again"
        secure
        autoCapitalize="none"
        returnKeyType="done"
        onSubmitEditing={handleRegister}
        error={errors.confirm}
      />
      <Button title="Create account" onPress={handleRegister} className="mt-2" />

      <View className="flex-row justify-center items-center mt-6">
        <Text className="text-ink-soft text-base">Already have an account? </Text>
        <Pressable onPress={() => router.replace("/login")} hitSlop={8} accessibilityRole="link">
          <Text className="text-primary font-extrabold text-base">Sign in</Text>
        </Pressable>
      </View>
    </AuthShell>
  )
}

export default RegisterScreen
