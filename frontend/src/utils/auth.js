// Mock-session helpers (swap with real JWT handling when frontend talks to the API:
// store the JWT as `ecocollect_token` and decode role from it instead).
export function getSession() {
  try {
    return JSON.parse(localStorage.getItem('ecocollect_user') || 'null')
  } catch {
    return null
  }
}

export function getRole() {
  return getSession()?.role || null
}

export function inferRole(email = '') {
  const e = email.toLowerCase()
  if (e.includes('admin')) return 'admin'
  if (e.includes('collector') || e.includes('kabir') || e.includes('meera')) return 'collector'
  return 'user'
}
