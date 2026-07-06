## 1. Project Setup

- [x] 1.1 Create Vue3 + Vite + TypeScript frontend project with `npm create vite@latest`
- [x] 1.2 Install frontend dependencies: embla-carousel-vue, gsap, vue-advanced-cropper, vue-router, pinia, axios
- [x] 1.3 Create Python FastAPI backend project with virtual environment and dependencies (fastapi, uvicorn, pyjwt, python-dotenv, qiniu)
- [x] 1.4 Create frontend `.env` with VITE_API_BASE_URL and Qiniu config
- [x] 1.5 Create backend `.env` with AUTH_USERNAME, AUTH_PASSWORD, JWT_SECRET, QINIU_ACCESS_KEY, QINIU_SECRET_KEY, QINIU_BUCKET, QINIU_DOMAIN
- [x] 1.6 Set up project structure: frontend/src/{views,components,composables,api,stores,styles,router} and backend/{routers,models,services}

## 2. Backend: Auth & API

- [x] 2.1 Implement FastAPI app entry point (main.py) with CORS middleware
- [x] 2.2 Implement JWT auth: token generation and verification middleware using PyJWT, reading credentials from .env
- [x] 2.3 Implement POST /api/login endpoint: validate username/password against .env, return JWT token
- [x] 2.4 Define Ticket data model (id, name, type, date, story, image_url, audio_url, created_at, updated_at)
- [x] 2.5 Implement SQLite database: create tickets table with schema (id TEXT PK, name, type CHECK, date, story, image_url, audio_url, created_at, updated_at) and indexes on date and type
- [x] 2.6 Implement GET /api/tickets: list all tickets sorted by date ascending, with optional ?type= filter
- [x] 2.7 Implement POST /api/tickets: create ticket with validation (name, type, date, image_url required)
- [x] 2.8 Implement GET /api/tickets/:id, PUT /api/tickets/:id, DELETE /api/tickets/:id
- [x] 2.9 Implement GET /api/tickets/stats: return total and per-category counts
- [x] 2.10 Implement GET /api/upload/token?ext=: generate Qiniu upload token and return { token, domain, key } with key format tickets/YYYY/MM/{uuid}.{ext}

## 3. Frontend: Auth & Routing

- [x] 3.1 Set up Vue Router with routes: /login, / (home), /profile
- [x] 3.2 Implement Login.vue: username/password form with validation and error display
- [x] 3.3 Implement auth store (Pinia): store JWT token, provide isAuthenticated state, handle logout
- [x] 3.4 Implement axios interceptor: attach JWT token to all requests, handle 401 redirect to login
- [x] 3.5 Implement route guard: redirect unauthenticated users to /login

## 4. Frontend: Film Strip Scroll Core

- [x] 4.1 Implement FilmStrip.vue: Embla container with embla-carousel-vue (axis: x, align: center, dragFree: true, loop: false)
- [x] 4.2 Implement FilmCard.vue: 3:4 aspect ratio card with photo (object-fit: cover), name, date, category icon, vintage paper styling (#f5f0e8 background, inner shadow, torn bottom edge)
- [x] 4.3 Implement useFilmScroll.ts composable: connect Embla scrollProgress to GSAP, expose currentSlide and scrollToCategory
- [x] 4.4 Implement FilmSprocket.vue: top and bottom sprocket hole rows using CSS repeating pattern, driven by GSAP at 0.8x scroll speed
- [x] 4.5 Implement FilmParallax.vue: dark gradient background layer driven by GSAP at 0.3x scroll speed
- [x] 4.6 Implement FilmGrain.vue: SVG feTurbulence noise overlay with stepping CSS animation at 8% opacity
- [x] 4.7 Implement CategoryFilter.vue: filter button bar (All, Transit, Cinema, Performance, Travel) wired to embla.scrollTo
- [x] 4.8 Implement Home.vue: compose FilmStrip, FilmSprocket, FilmParallax, FilmGrain, CategoryFilter, and floating "+" button
- [x] 4.9 Implement ticket store (Pinia): fetchTickets, createTicket, updateTicket, deleteTicket with optimistic update (update store first, API second, rollback on failure) and localStorage caching
- [x] 4.10 Wire Home.vue to ticket store: fetch on mount, pass tickets to FilmStrip as data source
- [x] 4.11 Implement lazy loading: IntersectionObserver or scroll-based image loading for off-screen cards (±3 positions from current viewport)

## 5. Frontend: Ticket Detail Popup

- [x] 5.1 Implement TicketDetail.vue: full-screen overlay with GSAP FLIP shared element open animation (3 phases, 600ms total)
- [x] 5.2 Implement close animation: reverse FLIP (info fadeout → photo shrink back → background unblur)
- [x] 5.3 Implement swipe-down-to-close gesture: track touch drag distance and velocity, close or spring back based on threshold
- [x] 5.4 Implement AudioPlayer.vue: play/pause control with progress bar and duration display for voice recordings
- [x] 5.5 Wire detail popup to film strip: pass selected ticket data, trigger open from FilmCard tap

## 6. Frontend: Add Ticket Flow

- [x] 6.1 Implement AddTicketPanel.vue: bottom sheet container with slide-up animation (GSAP y: 100% → 0)
- [x] 6.2 Implement PhotoCapture.vue: hidden file inputs for camera (capture="environment") and gallery, with size validation (max 10MB)
- [x] 6.3 Implement PhotoCropper.vue: vue-advanced-cropper with fixed 3:4 aspect ratio, pinch-zoom, drag reposition, output JPEG (quality 0.8, max 1200px)
- [x] 6.4 Implement TicketForm.vue: name input, type selector (4 chips), date picker, story textarea (max 500 chars with counter), save button
- [x] 6.5 Implement VoiceRecorder.vue: press-and-hold recording with MediaRecorder API, 60s max, Safari AAC/WebM format detection, playback preview
- [x] 6.6 Implement useVoiceRecord.ts composable: MediaRecorder lifecycle, AudioContext resume for iOS, blob generation
- [x] 6.7 Implement useFileUpload.ts composable: GET /api/upload/token?ext= → PUT blob directly to Qiniu → return constructed URL, with progress tracking and retry on failure
- [x] 6.8 Implement UploadProgress.vue: multi-file upload progress display (image + audio bars)
- [x] 6.9 Wire save flow: upload image via useFileUpload → upload audio (if present) → POST /api/tickets via ticket store (optimistic update) → close panel → scroll to new card → entrance animation (scale + glow pulse)

## 7. Frontend: Profile Center

- [x] 7.1 Implement Profile.vue: statistics display (total count + per-category breakdown with icons)
- [x] 7.2 Implement ticket list: scrollable list with thumbnail, name, date, type for each ticket
- [x] 7.3 Implement edit flow: open TicketForm in edit mode (pre-filled data), use useFileUpload if image changes, PUT via ticket store (optimistic update)
- [x] 7.4 Implement delete flow: confirmation dialog → DELETE via ticket store (optimistic update, immediately removed from list) → rollback on API failure
- [x] 7.5 Implement logout: clear JWT token from auth store and localStorage, redirect to /login

## 8. Polish & Integration

- [x] 8.1 Local caching already handled in ticket store (task 4.9); verify cache-then-fetch behavior works correctly on page load
- [x] 8.2 Implement color scheme: dark background (#0a0a0a), warm accents (#c4a35a), film-tone palette throughout
- [x] 8.3 Implement mobile adaptation: viewport meta, touch-action handling, safe area insets
- [x] 8.4 Test iOS Safari: verify MediaRecorder, AudioContext, touch scrolling, crop gestures
- [x] 8.5 Performance optimization: will-change hints on animated layers, GPU compositing for grain overlay
- [x] 8.6 Error handling: network errors, upload failures, API errors with user-friendly messages
