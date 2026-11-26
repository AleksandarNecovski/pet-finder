import { IMAGE_TYPES, MAX_IMAGE_MB } from './constants'
import { t } from '../i18n/i18n'

// Returns an error message, or '' if the file is fine
export function validateImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) return t('photo.errors.type')
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return t('photo.errors.size', { mb: MAX_IMAGE_MB })
  return ''
}