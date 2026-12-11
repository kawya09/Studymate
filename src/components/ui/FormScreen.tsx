import type { ReactNode } from "react"
import { KeyboardAvoidingView, Platform } from "react-native"
import { useGoBack } from "@/hooks/useGoBack"
import { Screen, ScreenHeader } from "./Screen"
import { Button } from "./Button"
import { ErrorBanner } from "./ErrorBanner"

interface FormScreenProps {
  title: string
  subtitle?: string
  submitLabel: string
  onSubmit: () => void
  onDelete?: () => void
  deleteLabel?: string
  submitting?: boolean
  /** Form-level error (for example a Firebase failure). */
  error?: string | null
  children: ReactNode
}

/** Shared layout for every add/edit screen: header, fields, save and optional delete. */
export const FormScreen = ({
  title,
  subtitle,
  submitLabel,
  onSubmit,
  onDelete,
  deleteLabel = "Delete",
  submitting = false,
  error = null,
  children
}: FormScreenProps) => {
  const goBack = useGoBack()
  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Screen>
        <ScreenHeader
          title={title}
          subtitle={subtitle}
          onBack={goBack}
        />
        <ErrorBanner message={error} />
        {children}
        <Button title={submitLabel} onPress={onSubmit} loading={submitting} icon="check" className="mt-2" />
        {onDelete ? (
          <Button
            title={deleteLabel}
            onPress={onDelete}
            variant="danger"
            icon="delete-outline"
            disabled={submitting}
            className="mt-3"
          />
        ) : null}
      </Screen>
    </KeyboardAvoidingView>
  )
}
