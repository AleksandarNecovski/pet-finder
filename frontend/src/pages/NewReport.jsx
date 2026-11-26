import { useCallback, useEffect, useRef, useState } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { api } from '../api'
import PhotoPanel from '../components/ai/PhotoPanel'
import PhotoUpload from '../components/ai/PhotoUpload'
import StepActions from '../components/common/StepActions'
import LocationPicker from '../components/map/LocationPicker'
import ReportDetailsForm from '../components/report/ReportDetailsForm'
import ReportReview from '../components/report/ReportReview'
import ReportStepper from '../components/report/ReportStepper'
import ReportTypeToggle from '../components/report/ReportTypeToggle'
import { validateImage } from '../utils/image'
import { buildPayload, createEmptyForm, normalizeAnalysis, validateDetails } from '../utils/reportForm'
import { getErrorMessage } from '../utils/validation'
import { useT } from '../i18n/languageContext'
import { HeaderToggles } from '../layout/PreferenceToggles'
import { t as tr } from '../i18n/i18n' // for callbacks, so they don't depend on the hook

const IDLE_ANALYSIS = { status: 'idle', error: '', seconds: null, filled: [] }

export default function NewReport() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const topRef = useRef(null)
  const requestId = useRef(0) // lets us ignore the answer of a cancelled analysis

  const [step, setStep] = useState(0) // 0 photo, 1 description, 2 location, 3 publish, 4 done
  const [form, setForm] = useState(() => createEmptyForm(searchParams.get('type') === 'FOUND' ? 'FOUND' : 'LOST'))
  const [photo, setPhoto] = useState(null) // { file, previewUrl }
  const [photoError, setPhotoError] = useState('')
  const [analysis, setAnalysis] = useState(IDLE_ANALYSIS)
  const [regenerating, setRegenerating] = useState(false)
  const [regenError, setRegenError] = useState('')
  const [showErrors, setShowErrors] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [publishError, setPublishError] = useState('')

  const { t } = useT()

  const setField = useCallback((patch) => setForm((f) => ({ ...f, ...patch })), [])

  // Free the memory of the preview image when it's replaced or the page closes
  const previewUrl = photo?.previewUrl
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    },
    [previewUrl],
  )

  // Every step starts at the top
  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start' })
  }, [step])

  const runAnalysis = useCallback(async (file) => {
    const id = ++requestId.current
    setAnalysis({ ...IDLE_ANALYSIS, status: 'loading' })
    const started = performance.now()
    try {
      const result = await api.analyzeImage(file)
      if (id !== requestId.current) return
      // The backend answers 200 even when the AI fails: analyzed=false + message, the photo is still saved
      if (result.analyzed === false) {
        setField({ imageUrl: result.imageUrl ?? null })
        setAnalysis({
          ...IDLE_ANALYSIS,
          status: 'error',
          error: result.message || tr('newReport.errors.aiNotAnalyzed'),
        })
        return
      }
      const { values, filled } = normalizeAnalysis(result)
      // Only fields the AI actually filled in overwrite the form
      setForm((f) => ({
        ...f,
        ...Object.fromEntries(filled.map((key) => [key, values[key]])),
        imageUrl: values.imageUrl,
      }))
      setAnalysis({ status: 'done', error: '', seconds: (performance.now() - started) / 1000, filled })
      setStep(1)
    } catch (err) {
      if (id !== requestId.current) return
      setAnalysis({
        ...IDLE_ANALYSIS,
        status: 'error',
        error: getErrorMessage(err, tr('newReport.errors.aiFailed')),
      })
    }
  }, [setField])

  const handleFile = (file) => {
    const problem = validateImage(file)
    if (problem) {
      setPhotoError(problem)
      return
    }
    setPhotoError('')
    setPhoto({ file, previewUrl: URL.createObjectURL(file) })
    runAnalysis(file)
  }

  const removePhoto = () => {
    requestId.current += 1 // ignore a running analysis
    setPhoto(null)
    setAnalysis(IDLE_ANALYSIS)
    setField({ imageUrl: null })
    setStep(0)
  }

  const fillManually = () => {
    setAnalysis({ ...IDLE_ANALYSIS, status: 'manual' })
    setStep(1)
  }

  // Asks the AI again, but only replaces the description (keeps the user's other edits).
  // The photo is already on the server, so it's described by its URL instead of uploading it again.
  const regenerate = async () => {
    setRegenerating(true)
    setRegenError('')
    try {
      const result = form.imageUrl ? await api.describeImage(form.imageUrl) : await api.analyzeImage(photo.file)
      if (result.analyzed === false) {
        setRegenError(result.message || t('newReport.errors.regenerate'))
        return
      }
      const { values } = normalizeAnalysis(result)
      if (values.description) setField({ description: values.description })
    } catch (err) {
      setRegenError(getErrorMessage(err, t('newReport.errors.regenerate')))
    } finally {
      setRegenerating(false)
    }
  }

  const continueFromDetails = () => {
    setShowErrors(true)
    if (Object.keys(validateDetails(form)).length === 0) {
      setShowErrors(false)
      setStep(2)
    }
  }

  const publish = async () => {
    setPublishing(true)
    setPublishError('')
    try {
      let imageUrl = form.imageUrl
      // The AI request failed before the photo reached the server (e.g. network error): upload it now
      if (photo && !imageUrl) {
        imageUrl = (await api.uploadImage(photo.file)).imageUrl
        setField({ imageUrl })
      }
      await api.createReport(buildPayload({ ...form, imageUrl }))
      setStep(4)
    } catch (err) {
      setPublishError(getErrorMessage(err, t('newReport.errors.publish')))
    } finally {
      setPublishing(false)
    }
  }

  return (
    <Box ref={topRef} sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <IconButton
          aria-label={t('newReport.backToExplore')}
          onClick={() => navigate('/explore')}
          sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" component="h1" fontWeight={700}>{t('newReport.title')}</Typography>
        <HeaderToggles />
      </Box>

      {step < 4 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 3 }}>
          <ReportTypeToggle value={form.type} onChange={(type) => setField({ type })} />
          <Box sx={{ flex: '1 1 380px', maxWidth: 560 }}>
            <ReportStepper activeStep={step} />
          </Box>
        </Box>
      )}

      {step === 0 && (
        <PhotoUpload
          photo={photo}
          status={analysis.status}
          error={analysis.error}
          photoError={photoError}
          onFile={handleFile}
          onRetry={() => runAnalysis(photo.file)}
          onManual={fillManually}
          onRemove={removePhoto}
          onContinue={() => setStep(1)}
        />
      )}

      {step === 1 && photo && (
        <Box
          sx={{
            display: 'grid', gap: 3, alignItems: 'start',
            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 5fr) minmax(0, 6fr)' },
          }}
        >
          <PhotoPanel
            photo={photo}
            aiActive={analysis.status === 'done'}
            aiSeconds={analysis.seconds}
            description={form.description}
            onDescriptionChange={(description) => setField({ description })}
            onRemove={removePhoto}
            onRegenerate={regenerate}
            regenerating={regenerating}
            regenError={regenError}
          />
          <ReportDetailsForm
            form={form}
            aiFields={analysis.filled}
            errors={showErrors ? validateDetails(form) : {}}
            onChange={setField}
            onBack={() => setStep(0)}
            onNext={continueFromDetails}
          />
        </Box>
      )}

      {step === 2 && (
        <Paper sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h5" component="h2" fontWeight={700}>
            {form.type === 'LOST' ? t('newReport.locationTitleLost') : t('newReport.locationTitleFound')}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            {t('newReport.locationText')}
          </Typography>
          <LocationPicker
            type={form.type}
            lat={form.lat}
            lng={form.lng}
            address={form.address}
            onChange={setField}
          />
          <StepActions
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
            nextLabel={t('newReport.continueArrow')}
            nextDisabled={form.lat == null}
          />
        </Paper>
      )}

      {step === 3 && (
        <Paper sx={{ p: { xs: 2, sm: 3 }, maxWidth: 760, mx: 'auto' }}>
          <Typography variant="h5" component="h2" fontWeight={700}>{t('newReport.reviewTitle')}</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>{t('newReport.reviewText')}</Typography>
          <ReportReview form={form} photoUrl={photo?.previewUrl} />
          {publishError && <Alert severity="error" sx={{ mt: 2 }}>{publishError}</Alert>}
          <StepActions
            onBack={() => setStep(2)}
            onNext={publish}
            nextLabel={publishing ? t('newReport.publishing') : t('newReport.publish')}
            loading={publishing}
          />
        </Paper>
      )}

      {step === 4 && (
        <Paper sx={{ p: { xs: 3, sm: 5 }, maxWidth: 520, mx: 'auto', textAlign: 'center' }}>
          <CheckCircleIcon color="success" sx={{ fontSize: 64 }} />
          <Typography variant="h5" component="h2" fontWeight={700} sx={{ mt: 1 }}>{t('newReport.publishedTitle')}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
            {t('newReport.publishedText')}
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5, justifyContent: 'center' }}>
            <Button component={RouterLink} to="/explore" variant="contained" size="large">{t('newReport.viewOnMap')}</Button>
            <Button component={RouterLink} to="/my-reports" variant="outlined" color="secondary" size="large">
              {t('nav.myReports')}
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  )
}