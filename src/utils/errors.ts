const MESSAGES: Record<string, string> = {
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/user-not-found": "No account exists for that email.",
  "auth/wrong-password": "Incorrect email or password.",
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/email-already-in-use": "An account with that email already exists. Try signing in instead.",
  "auth/weak-password": "Choose a stronger password (at least 6 characters).",
  "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
  "auth/network-request-failed": "Can't reach the network. Check your connection and try again.",
  "auth/requires-recent-login": "Please sign in again to do that.",
  "permission-denied": "You don't have access to that data. Make sure the Firestore security rules are deployed.",
  unavailable: "Firebase is unreachable right now. Check your connection and try again.",
  "failed-precondition": "Firestore needs an index for this query. Check the console log for a setup link.",
  unauthenticated: "Your session has expired. Sign in again."
}

/** Turns any thrown value into a message that is safe to show to a student. */
export const getErrorMessage = (error: unknown, fallback = "Something went wrong. Please try again.") => {
  if (typeof error === "object" && error !== null) {
    const code = (error as { code?: unknown }).code
    if (typeof code === "string") {
      const known = MESSAGES[code] ?? MESSAGES[code.replace(/^firestore\//, "")]
      if (known) return known
    }
    if (error instanceof Error && !("code" in error) && error.message) {
      return error.message
    }
  }
  return fallback
}
