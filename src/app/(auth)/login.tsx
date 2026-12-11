import { useState } from "react"
import { Pressable, Text, View } from "react-native"
import { useRouter } from "expo-router"
import { AuthShell } from "@/components/AuthShell"
import { Button } from "@/components/ui/Button"
import { TextField } from "@/components/ui/TextField"
import { ErrorBanner } from "@/components/ui/ErrorBanner"
import { login } from "@/service/auth.service"
import { useLoader } from "@/hooks/useLoader"
import { useToast } from "@/hooks/useToast"
import { getErrorMessage } from "@/utils/errors"
import { hasErrors, isValidEmail, type FieldErrors } from "@/utils/validation"

type Field = "email" | "password"

const LoginScreen = () => {
  const router = useRouter()
  const { showLoader, hideLoader } = useLoader()
  const { showSuccess } = useToast()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<FieldErrors<Field>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const validate = () => {
    const next: FieldErrors<Field> = {}
    if (!email.trim()) next.email = "Enter your email address."
    else if (!isValidEmail(email)) next.email = "That email address doesn't look right."
    if (!password) next.password = "Enter your password."
    setErrors(next)
    return !hasErrors(next)
  }

  const handleLogin = async () => {
    setFormError(null)
    if (!validate()) return
    try {
      showLoader()
      await login(email, password)
      showSuccess("Welcome back to StudyMate")
      // The (auth) layout redirects to /home as soon as Firebase reports the session.
    } catch (err) {
      setFormError(getErrorMessage(err, "We couldn't sign you in. Please try again."))
    } finally {
      hideLoader()
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to see today's tasks, study sessions and upcoming exams.">
      <ErrorBanner message={formError} />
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
        placeholder="Your password"
        secure
        autoCapitalize="none"
        autoComplete="password"
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        error={errors.password}
      />
      <Button title="Sign in" onPress={handleLogin} className="mt-2" />

      <View className="flex-row justify-center items-center mt-6">
        <Text className="text-ink-soft text-base">New to StudyMate? </Text>
        <Pressable onPress={() => router.push("/register")} hitSlop={8} accessibilityRole="link">
          <Text className="text-primary font-extrabold text-base">Create an account</Text>
        </Pressable>
      </View>
    </AuthShell>
  )
}

export default LoginScreen
