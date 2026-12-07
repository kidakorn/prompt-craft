# Project Conventions (`build_prompt`)

## Scripts (`package.json`)
- `npm run dev` — Start Vite development server
- `npm run build` — Production build (`vite build`)
- `npm run preview` — Preview production build

## Installed Libraries
- **Core:** `vue`, `vite`, `@vitejs/plugin-vue`
- **UI & Styling:** `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css`, `reka-ui`, `class-variance-authority`, `cn`, `@lucide/vue`
- **Utilities & Features:** `@vueuse/core`, `vee-validate`, `vue-sonner`, `embla-carousel-vue`, `shiki`, `vue-input-otp`

## Existing UI Components (`src/components/ui/`)
Check and reuse these components (importing from `@/components/ui/<name>`) before building new ones:
- Layout & Navigation: `accordion`, `aspect-ratio`, `breadcrumb`, `sidebar`, `tabs`, `stepper`
- Feedback & Overlays: `alert`, `alert-dialog`, `sonner`, `spinner`, `skeleton`, `tooltip`
- Inputs & Actions: `button`, `button-group`, `switch`, `slider`, `tags-input`, `textarea`, `toggle`, `toggle-group`
- Data & Display: `avatar`, `badge`, `calendar`, `table`
- Chat / AI UI: `attachment`, `bubble`, `trace`

## Coding Guidelines
- Keep components in JavaScript (`.vue` with `<script setup>`, `.js` helpers).
- Use `@/` path aliases instead of deep relative imports (`../../`).
- Keep styling consistent with Tailwind v4 tokens and CSS variables in `src/style.css`.
- **Icons over Emojis:** Always use `@lucide/vue` icons in UI instead of Unicode emojis.
- **Best-Practice Structure:** Separate static data (`src/data/`), pure logic/helpers (`src/lib/`), and UI components (`src/components/`).
- **Basic, Readable Code:** Favor simple, straightforward JavaScript and Vue patterns over over-engineering.
- **English Comments:** Write code comments in concise, clear English.
