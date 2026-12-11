import { Alert, Platform } from "react-native"

/** Native confirmation dialog (falls back to window.confirm on web, where Alert buttons don't work). */
export const confirmAction = (
  title: string,
  message: string,
  onConfirm: () => void,
  confirmLabel = "Delete"
) => {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && window.confirm(`${title}\n\n${message}`)) {
      onConfirm()
    }
    return
  }
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: confirmLabel, style: "destructive", onPress: onConfirm }
  ])
}
