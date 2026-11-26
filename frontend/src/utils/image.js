import { IMAGE_TYPES, MAX_IMAGE_MB } from './constants'

// Returns an error message, or '' if the file is fine
export function validateImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) return 'Only JPG, PNG or WEBP images are allowed.'
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `The image must be smaller than ${MAX_IMAGE_MB} MB.`
  return ''
}