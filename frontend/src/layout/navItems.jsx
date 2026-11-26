import MapOutlinedIcon from '@mui/icons-material/MapOutlined'
import PetsOutlinedIcon from '@mui/icons-material/PetsOutlined'

// labelKey is translated with t() where the menu is drawn
export const navItems = [
  { labelKey: 'nav.explore', to: '/explore', icon: <MapOutlinedIcon /> },
  { labelKey: 'nav.myReports', to: '/my-reports', icon: <PetsOutlinedIcon /> },
]

export const newReportPath = '/new'
