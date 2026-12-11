import React, { createContext, useCallback, useEffect, useState, ReactNode } from "react"
import { onAuthStateChanged, User } from "firebase/auth"
import { auth } from "@/service/firebase"

interface AuthContextType {
  user: User | null
  /** The student's name, kept in state because Firebase mutates the `user` object in place. */
  displayName: string
  /** True only while Firebase restores the previous session on app start. */
  loading: boolean
  /** Re-reads the signed-in user (call after changing their profile). */
  refreshUser: () => Promise<void>
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  displayName: "",
  loading: true,
  refreshUser: async () => {}
})

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [displayName, setDisplayName] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (usr) => {
      setUser(usr)
      setDisplayName(usr?.displayName ?? "")
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const refreshUser = useCallback(async () => {
    const current = auth.currentUser
    if (!current) return
    await current.reload()
    setDisplayName(current.displayName ?? "")
  }, [])

  return (
    <AuthContext.Provider value={{ user, displayName, loading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}
