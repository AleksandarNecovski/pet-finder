export const SKOPJE = { lat: 41.9981, lng: 21.4254 }

export const SPECIES = ['DOG', 'CAT', 'OTHER']
export const SIZES = ['SMALL', 'MEDIUM', 'LARGE']

// Colors are free text (lowercase English). These are just the quick-pick options.
export const COLOR_OPTIONS = [
  { value: 'white', label: 'White', hex: '#FFFFFF' },
  { value: 'black', label: 'Black', hex: '#16171B' },
  { value: 'brown', label: 'Brown', hex: '#A8683A' },
  { value: 'gray', label: 'Gray', hex: '#9AA0A6' },
  { value: 'orange', label: 'Orange', hex: '#F0933A' },
  { value: 'yellow', label: 'Yellow', hex: '#F2C94C' },
  { value: 'tan', label: 'Tan', hex: '#D2B48C' },
  { value: 'cream', label: 'Cream', hex: '#F5E6C8' },
]

// README: JPG / PNG / WEBP only, up to 8 MB
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGE_MB = 8