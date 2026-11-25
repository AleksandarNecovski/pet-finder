import * as real from './real'
import * as mock from './mock'

export const api = import.meta.env.VITE_USE_MOCK === 'true' ? mock : real