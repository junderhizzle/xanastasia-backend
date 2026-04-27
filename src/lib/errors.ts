export function apiError(message: string, code: string) {
  return { error: message, code }
}
