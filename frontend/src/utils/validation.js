export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

// Backend errors are ProblemDetail: { status, title, detail, errors?: { field: message } }.
// Shows the first field error if there is one, otherwise the general detail.
export const getErrorMessage = (err, fallback) => {
  const data = err?.response?.data
  const firstFieldError = data?.errors && Object.values(data.errors)[0]
  return firstFieldError || data?.detail || data?.message || fallback
}
