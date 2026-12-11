export type FieldErrors<T extends string> = Partial<Record<T, string>>

export const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())

export const hasErrors = (errors: object) => Object.keys(errors).length > 0
