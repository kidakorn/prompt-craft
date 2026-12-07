---
name: project-workflow
description: >-
  Project workflow and engineering conventions for build_prompt (Vue 3, Vite,
  Tailwind CSS v4, Reka UI / shadcn-vue). Must be read before every task to
  enforce the mandatory Plan-and-Approve workflow and project standards.
---

# Project Workflow (`build_prompt`)

Follow this workflow for **every task** in this repository—no exceptions.

## Mandatory Workflow

1. **Inspect**
   - Locate and read only the relevant files (`src/`, `components.json`, `package.json`, etc.) to understand the current implementation.
   - Do **not** modify any project files during this step.

2. **Plan & Wait for Approval**
   - Present a concise, concrete Plan covering:
     - **Goal:** What will change and why.
     - **Files:** Exact paths to be created, edited, or deleted.
     - **Approach:** Key implementation steps and UI/component choices.
     - **Verification:** How you will verify the change (e.g., `npm run build`).
   - **STOP and wait for explicit user approval** (e.g., `Proceed` or written confirmation) before editing or creating any code/config files.

3. **Implement**
   - Execute only what was approved in the Plan. If scope needs to change significantly, pause and re-confirm with the user.
   - Adhere to the project tech stack and conventions below.

4. **Verify**
   - Run `npm run build` to confirm there are no Vite/Vue build or bundling errors.
   - Report only verified file paths, symbol names, and observed command results.

---

## Tech Stack & Core Conventions

- **Framework:** Vue 3 (`vue` `^3.5.46`) with Vite (`^8.4.0`).
- **Language:** **JavaScript** (not TypeScript; `typescript: false` in `components.json`). Use `<script setup>` without `lang="ts"`.
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`, `src/style.css`, `tw-animate-css`) with CSS variables enabled (`new-york` style).
- **UI Primitives & Icons:** `reka-ui` (shadcn-vue components in `src/components/ui/`) and `@lucide/vue` icons.
- **Path Aliases** (from `jsconfig.json` & `components.json`):
  - `@/*` -> `./src/*`
  - `@/components`, `@/components/ui`, `@/lib/utils`, `@/composables`
- **Reuse Existing UI:** Always check `src/components/ui/` before creating custom UI primitives. Use `cn` from `@/lib/utils` for conditional class merging.

For the full list of available UI component folders and project details, see [project-conventions.md](./references/project-conventions.md).
