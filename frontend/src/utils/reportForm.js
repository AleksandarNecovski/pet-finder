import { SIZES, SPECIES } from './constants'
import { t } from '../i18n/i18n'

export const MAX_NOTES = 500
export const MAX_FEATURES = 8

// Value for <input type="datetime-local"> in local time: "2026-11-26T18:30"
export function toLocalInputValue(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export const createEmptyForm = (type = 'LOST') => ({
  type,
  name: '',
  species: '',
  breed: '',
  size: '',
  colors: [],
  features: [],
  description: '',
  notes: '',
  eventDate: toLocalInputValue(),
  lat: null,
  lng: null,
  address: '',
  imageUrl: null,
})

const cleanList = (list) => (Array.isArray(list) ? list.map((s) => String(s).trim()).filter(Boolean) : [])

// The AI answers in Macedonian ("бела", "кафеава"); the quick-pick colors are English values.
// Known colors are mapped so the right chip gets selected, unknown ones stay as they are.
const COLOR_ALIASES = {
  бела: 'white', бел: 'white', бело: 'white',
  црна: 'black', црн: 'black', црно: 'black',
  кафеава: 'brown', кафеав: 'brown', кафена: 'brown', кафен: 'brown',
  сива: 'gray', сив: 'gray', сиво: 'gray',
  портокалова: 'orange', портокалов: 'orange', риѓа: 'orange', рижа: 'orange',
  жолта: 'yellow', жолт: 'yellow',
  'светло кафеава': 'tan', светлокафеава: 'tan', беж: 'tan',
  крем: 'cream', кремаста: 'cream',
}
const toColorValue = (c) => COLOR_ALIASES[c] ?? c

// Turns the AI answer into form values, plus the list of fields the AI actually filled in
export function normalizeAnalysis(result) {
  const values = {
    species: SPECIES.includes(result.species) ? result.species : '',
    breed: String(result.breed ?? '').trim(),
    size: SIZES.includes(result.size) ? result.size : '',
    colors: [...new Set(cleanList(result.colors).map((c) => toColorValue(c.toLowerCase())))],
    features: cleanList(result.features),
    description: String(result.description ?? '').trim(),
    imageUrl: result.imageUrl ?? null,
  }
  const filled = ['species', 'breed', 'size', 'colors', 'features', 'description'].filter((key) =>
    Array.isArray(values[key]) ? values[key].length > 0 : Boolean(values[key]),
  )
  return { values, filled }
}

export function validateDetails(form) {
  const errors = {}
  if (!form.species) errors.species = t('form.errors.species')
  if (!form.size) errors.size = t('form.errors.size')
  if (form.colors.length === 0) errors.colors = t('form.errors.colors')
  if (!form.eventDate) errors.eventDate = t('form.errors.eventDate')
  else if (new Date(form.eventDate) > new Date()) errors.eventDate = t('form.errors.future')
  return errors
}

// The body of POST /api/reports
export function buildPayload(form) {
  const orNull = (s) => s.trim() || null
  return {
    type: form.type,
    name: form.type === 'LOST' ? orNull(form.name) : null, // found pets have no name
    species: form.species,
    breed: orNull(form.breed),
    size: form.size,
    colors: form.colors,
    features: form.features,
    description: form.description.trim(),
    notes: orNull(form.notes),
    imageUrl: form.imageUrl,
    lat: form.lat,
    lng: form.lng,
    address: orNull(form.address),
    eventDate: form.eventDate,
  }
}