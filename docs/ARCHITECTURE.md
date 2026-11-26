# Шапа — Изгубени и најдени миленици · Архитектура

> Извор: „Изгубени и најдени миленици — план за изработка“ (30.10.2026) + Figma `FindMyPet` (12 екрани).
> Дијаграми и екрани: [`design/mockups/`](../design/mockups/)

---

## 1. Систем на едно место

![Архитектура](../design/mockups/00-architecture.svg)

| Слој | Технологија | Одговорност |
|---|---|---|
| Клиент | React 18 + Vite, MUI v6, React Router, Axios, react-leaflet | UI, мапа, форми, auth-token, polling за известувања |
| API | Java 21, Spring Boot 3 (Web, Security+JWT, Validation, Data JPA, Mail, Flyway) | REST `/api/**`, бизнис логика, upload на слики |
| AI | **Google Gemini API** (бесплатен клуч од Google AI Studio) преку Spring AI: `gemini-flash-lite-latest` (vision), `gemini-embedding-001` (1536). Се користи OpenAI-компатибилниот API на Gemini, затоа зависноста е `spring-ai-starter-model-openai`. | слика → JSON опис; опис → вектор |
| Податоци | PostgreSQL 16 + pgvector (Docker) | 4 табели, косинусна сличност `<=>`, Haversine во SQL |
| Фајлови | локална папка `uploads/` → (подоцна Cloudinary) | слики, сервирани на `/uploads/**` |
| Email | Spring Mail (SMTP) | порака за можно поклопување |

**Принципи:** monorepo, API-договорот (дел 5 од планот) е единствената врска помеѓу frontend и backend → двајцата работат паралелно; frontend оди на mock податоци додека backend не е готов.

---

## 2. Структура на monorepo

```
pet-finder/
├── backend/                                  # Spring Boot 3 (Maven) – се отвора во IntelliJ
│   ├── pom.xml
│   └── src/
│       ├── main/java/mk/petfinder/
│       │   ├── PetFinderApplication.java
│       │   ├── config/
│       │   │   ├── SecurityConfig.java           # JWT filter chain, јавни vs заштитени рути
│       │   │   ├── CorsConfig.java               # http://localhost:5173
│       │   │   ├── WebConfig.java                # /uploads/** → file:uploads/
│       │   │   └── AiConfig.java                 # ChatClient bean
│       │   ├── security/
│       │   │   ├── JwtService.java               # издавање / валидација на token
│       │   │   ├── JwtAuthFilter.java
│       │   │   └── CurrentUser.java              # helper за најавениот корисник
│       │   ├── controller/
│       │   │   ├── AuthController.java           # /api/auth/register, /login
│       │   │   ├── AiController.java             # /api/ai/analyze (multipart)
│       │   │   ├── ReportController.java         # /api/reports/**
│       │   │   ├── MatchController.java          # /api/matches/{id}
│       │   │   └── NotificationController.java   # /api/notifications/**
│       │   ├── dto/
│       │   │   ├── auth/      (RegisterRequest, LoginRequest, AuthResponse)
│       │   │   ├── report/    (CreateReportRequest, ReportResponse, ReportSummary, ReportFilter)
│       │   │   ├── ai/        (PetDescription, AnalyzeResponse)
│       │   │   ├── match/     (MatchResponse, MatchDecisionRequest)
│       │   │   └── notification/ (NotificationResponse)
│       │   ├── model/
│       │   │   ├── User.java · Report.java · Match.java · Notification.java
│       │   │   └── enums/ (ReportType, ReportStatus, MatchStatus, Species, Size)
│       │   ├── repository/
│       │   │   ├── UserRepository.java
│       │   │   ├── ReportRepository.java         # native: radius + vector search
│       │   │   ├── MatchRepository.java
│       │   │   └── NotificationRepository.java
│       │   ├── service/
│       │   │   ├── AuthService.java
│       │   │   ├── ReportService.java            # CRUD, resolve, филтри
│       │   │   ├── ImageStorageService.java      # uploads/ (интерфејс → лесно Cloudinary)
│       │   │   ├── AiService.java                # describe(image), embed(text)
│       │   │   ├── MatchingService.java          # кандидати + score ≥ 0.70
│       │   │   └── NotificationService.java      # DB запис + email
│       │   ├── mapper/                           # Entity ↔ DTO
│       │   └── exception/
│       │       ├── GlobalExceptionHandler.java   # @RestControllerAdvice → ProblemDetail
│       │       └── NotFoundException.java …
│       ├── main/resources/
│       │   ├── application.yml                   # без тајни, само ${ENV}
│       │   ├── application-local.yml             # .gitignore
│       │   └── db/migration/
│       │       ├── V1__init.sql                  # extension vector + 4 табели + индекси
│       │       └── V2__seed_demo.sql             # тест податоци
│       └── test/java/mk/petfinder/               # MatchingServiceTest, ReportControllerIT
│
├── frontend/                                 # React + Vite – npm run dev
│   ├── package.json · vite.config.js · index.html
│   └── src/
│       ├── main.jsx                          # ThemeProvider + Router + AuthProvider
│       ├── App.jsx                           # рути
│       ├── theme/
│       │   ├── tokens.js                     # бои, радиуси, сенки (од Figma Design System)
│       │   └── theme.js                      # createTheme + component overrides
│       ├── api/
│       │   ├── client.js                     # axios instance, JWT interceptor, 401 → logout
│       │   ├── auth.js · reports.js · ai.js · matches.js · notifications.js
│       │   └── mock/                         # лажни податоци додека backend не е готов
│       ├── auth/
│       │   ├── AuthContext.jsx               # user, token (localStorage), login/logout
│       │   └── ProtectedRoute.jsx
│       ├── hooks/
│       │   ├── useReports.js · useNotifications.js (polling 30 s)
│       │   ├── useGeolocation.js · useDebounce.js
│       ├── layout/
│       │   ├── AppShell.jsx                  # одлучува: Sidebar | Rail | BottomNav
│       │   ├── Sidebar.jsx (≥1200) · NavRail.jsx (600–1199) · BottomNav.jsx (<600)
│       │   └── TopBar.jsx                    # пребарување + NotificationBell
│       ├── components/
│       │   ├── map/        PetMap.jsx · PetMarker.jsx · LocationPicker.jsx · MapPreview.jsx
│       │   ├── report/     PetCard.jsx · StatusBadge.jsx · FilterBar.jsx · ReportList.jsx
│       │   ├── ai/         AiDropzone.jsx · AiSkeleton.jsx · AiField.jsx (✨ ознака)
│       │   ├── match/      MatchCompare.jsx · ScoreRing.jsx · ScoreBreakdown.jsx
│       │   ├── notifications/ NotificationBell.jsx · NotificationList.jsx
│       │   └── common/     PetAvatar.jsx · EmptyState.jsx · ResponsiveDialog.jsx
│       ├── pages/
│       │   ├── Landing.jsx · Login.jsx · Register.jsx
│       │   ├── Explore.jsx                   # мапа + feed
│       │   ├── NewReport.jsx                 # 3 чекори: Фото+AI → Детали → Локација
│       │   ├── ReportDetails.jsx             # детали + можни поклопувања
│       │   ├── Matches.jsx · MyReports.jsx · Notifications.jsx
│       └── utils/          distance.js · timeAgo.js · formatters.js
│
├── design/mockups/                           # SVG екрани (desktop / tablet / mobile)
├── docs/ARCHITECTURE.md
├── docker-compose.yml                        # pgvector/pgvector:pg16
├── .github/workflows/ci.yml                  # mvn -B verify + npm run build на секој PR
├── .gitignore                                # target/ node_modules/ .idea/ uploads/ .env application-local.yml
└── README.md
```

---

## 3. Backend

### 3.1 Модел на податоци (Flyway `V1__init.sql`)

```
users ─┐ 1
       │
       ├─< reports (user_id)          type LOST|FOUND, species, breed, colors, size, features,
       │      │                        description, image_url, lat, lng, address, event_date,
       │      │                        status ACTIVE|RESOLVED, embedding vector(1536)
       │      ├─< matches.lost_report_id
       │      └─< matches.found_report_id   score, distance_m, status NEW|CONFIRMED|REJECTED
       │
       └─< notifications (user_id) ─> matches (match_id)   message, is_read
```

Индекси: `reports(type, species, status)`, `reports(event_date)`, `notifications(user_id, is_read)`;
за вектор (опционално кога ќе има многу редови): `CREATE INDEX ON reports USING hnsw (embedding vector_cosine_ops);`

### 3.2 Тек: нова пријава → поклопување → известување

```
Frontend              ReportController   ReportService     AiService      MatchingService     NotificationService
   │ POST /api/ai/analyze (слика)
   │──────────────────────────────────────────────────────▶ describe() ──▶ Gemini vision
   │◀──────────── PetDescription + image_url ─────────────│
   │ (корисникот поправа поле)
   │ POST /api/reports ─▶ create() ─────▶ save()
   │                                       ├─ embed("куче, бигл, …") ──▶ Gemini embeddings
   │                                       └─ findMatches(report) ───▶ SQL: спротивен тип, ист вид,
   │                                                                        ACTIVE, 30 дена, ORDER BY <=>
   │                                                                   score = 0.6·sim + 0.25·(1−d/5000) + 0.15·(1−days/30)
   │                                                                   score ≥ 0.70 → INSERT matches ──▶ notify(обајцата)
   │                                                                                                    ├─ INSERT notifications
   │◀── 201 ReportResponse                                                                             └─ JavaMailSender
   │ GET /api/notifications (на секои 30 s) → badge на ѕвончето
```

Совет: `findMatches` + email во `@Async` (или `@TransactionalEventListener(AFTER_COMMIT)`), за POST да врати веднаш.

### 3.3 Безбедност

| Рута | Пристап |
|---|---|
| `POST /api/auth/**`, `GET /api/reports`, `GET /api/reports/{id}`, `GET /uploads/**` | јавно |
| се друго | JWT (`Authorization: Bearer …`) |
| контакт (телефон/email) во `ReportResponse` | се полни **само** ако има најавен корисник |
| `PUT /api/reports/{id}/resolve`, `PUT /api/matches/{id}` | само сопственикот на пријавата (проверка во сервис) |

Upload: само `image/jpeg|png|webp`, макс. 8 MB (`spring.servlet.multipart.max-file-size`), име на фајл = UUID.

### 3.4 API договор

| Метод | Ендпоинт | Екран |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Login, Register |
| POST | `/api/ai/analyze` | NewReport · чекор 1 |
| POST | `/api/reports` | NewReport · зачувај |
| GET | `/api/reports?lat&lng&radiusKm&type&species&from` | Explore |
| GET | `/api/reports/{id}` | ReportDetails |
| GET | `/api/reports/mine` | MyReports |
| PUT | `/api/reports/{id}/resolve` | MyReports, ReportDetails |
| GET | `/api/reports/{id}/matches` | ReportDetails · Matches |
| PUT | `/api/matches/{id}` `{status}` | MatchCompare |
| GET | `/api/notifications` · PUT `/api/notifications/{id}/read` | NotificationBell |

Грешки: еден формат `ProblemDetail` (`{ type, title, status, detail, errors[] }`) → frontend прикажува Snackbar.

---

## 4. Frontend

### 4.1 Рути

| Пат | Страна | Заштитена |
|---|---|---|
| `/` | Landing | – |
| `/login`, `/register` | Login, Register | – |
| `/explore` | Explore (мапа + feed) | – |
| `/reports/new` | NewReport | ✔ |
| `/reports/:id` | ReportDetails (контакт само за најавен) | делумно |
| `/matches` | Matches | ✔ |
| `/me/reports` | MyReports | ✔ |
| `/notifications` | Notifications (само на телефон; на desktop е dropdown) | ✔ |

### 4.2 Состојба

- **AuthContext** — token во `localStorage`, axios interceptor го додава; `401` → logout + redirect.
- **Серверски податоци** — custom hooks (`useReports`, `useNotifications`) со `AbortController`; (опционално TanStack Query ако сакате кеш/refetch без рачна работа).
- **Филтри на Explore** — во URL query (`?type=LOST&species=DOG&r=5`), за линкот да може да се сподели и Back да работи.

### 4.3 Design tokens (од Figma → `theme/tokens.js`)

```js
export const tokens = {
  ink: '#16171B', ink2: '#4A4E59', ink3: '#8B909C', line: '#E7E4DE',
  bg: '#F6F4F0', surface: '#FFFFFF',
  coral: '#F26B3A',      // бренд / примарно дејство
  lost: '#E5484D',       // ИЗГУБЕНО (маркер, badge со glow)
  found: '#1F9D61',      // ПРОНАЈДЕНО
  ai: '#7C5CFF',         // се што е AI (✨ полиња, match %)
  link: '#3B82F6',
  radius: { sm: 10, md: 14, lg: 20, xl: 28 },
  shadow: { card: '0 1px 2px rgba(22,23,27,.06), 0 8px 24px rgba(22,23,27,.06)' },
};
```

```js
// theme/theme.js
export const theme = createTheme({
  breakpoints: { values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 } },
  palette: {
    primary: { main: tokens.coral }, secondary: { main: tokens.ink },
    error: { main: tokens.lost }, success: { main: tokens.found },
    background: { default: tokens.bg, paper: tokens.surface },
    text: { primary: tokens.ink, secondary: tokens.ink2 },
  },
  shape: { borderRadius: 14 },
  typography: { fontFamily: 'Inter, Roboto, system-ui, sans-serif',
    h1: { fontWeight: 800, letterSpacing: '-0.02em' }, button: { textTransform: 'none', fontWeight: 600 } },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 999, minHeight: 44 } } },
    MuiCard:   { styleOverrides: { root: { borderRadius: 20, boxShadow: tokens.shadow.card } } },
    MuiChip:   { styleOverrides: { root: { borderRadius: 999, fontWeight: 600 } } },
  },
});
```

Пристапност: текст `ink` на `bg` ≈ 16:1; бела на `coral` за копчиња ≥ 3:1 (големо/болд) — за мал текст на портокалово користи `ink`. Статусот никогаш само со боја: секогаш и текст „ИЗГУБЕНО“/„ПРОНАЈДЕНО“ + икона. Touch target ≥ 44 px, `prefers-reduced-motion` гаси glow анимација.

### 4.4 Респонзивност

| Опсег | Уреди | Навигација | Explore | NewReport | Details + Matches |
|---|---|---|---|---|---|
| **xs < 600** | телефон | `BottomNav` (5 ставки, „+“ во средина) + TopBar | мапа на цел екран + **bottom sheet** (SwipeableDrawer) со картички; копче Мапа/Листа | 1 колона, чекори со `MobileStepper`, копче долу (sticky), камера директно (`capture="environment"`) | една колона; поклопување = две слики една до друга (50/50), breakdown под нив |
| **sm 600–899** | мал таблет / телефон хоризонтално | `NavRail` (72 px икони) | мапа горе 50 %, картички 2 колони долу | 1 колона, поширока | слика + инфо во 1 колона |
| **md 900–1199** | таблет / мал лаптоп | `NavRail` | split: листа 360 px · мапа | 2 колони (слика · полиња) | 2 колони |
| **lg ≥ 1200** | лаптоп / desktop | `Sidebar` 248 px | split: листа 420 px · мапа | 2 колони + stepper горе | 2 колони + sticky страна со контакт |
| **xl ≥ 1536** | голем монитор | `Sidebar` | листата е 2 колони картички | содржина `maxWidth: 1280` центрирана | `maxWidth: 1280` |

Правила: `Grid2` + `useMediaQuery(theme.breakpoints.down('sm'))` само во `AppShell`/`Explore`, се друго со `sx={{ xs, md }}`; слики `aspect-ratio` + `loading="lazy"`; мапа `invalidateSize()` кога се менува layout; `100dvh` наместо `100vh` (iOS лента).

### 4.5 Екрани

| SVG | Што прикажува |
|---|---|
| `01-explore-desktop.svg` | Sidebar, филтри, feed + мапа, отворен popup на маркер |
| `02-explore-tablet.svg` | NavRail, мапа горе, картички во 2 колони |
| `03-explore-mobile.svg` | цела мапа, bottom sheet, FAB, BottomNav |
| `04-new-report-desktop.svg` | Stepper, AI dropzone, авто-пополнети полиња со ✨ |
| `05-new-report-mobile.svg` | AI loading skeleton состојба |
| `06-details-match-desktop.svg` | детали, мапа, заклучен контакт, 89 % поклопување со breakdown |
| `07-details-match-mobile.svg` | истото во една колона |
| `08-my-reports-desktop.svg` | Мои пријави (Активни/Решени), „Пронајдено“, отворено ѕвонче |
| `09-my-reports-mobile.svg` | Мои пријави + листа известувања |

---

## 5. Следни чекори

1. Иницијализирај го `pet-finder` репото со оваа структура (празен Spring Boot + Vite проект, docker-compose, README, .gitignore, CI).
2. `V1__init.sql` + entity класи → `ReportController` со mock AI.
3. Frontend: `theme/`, `AppShell` (трите навигации), `Explore` со mock податоци.
4. Вистински AI + matching, па известувања.
