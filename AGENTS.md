# Project Rules (`build_prompt`)

## 1. Mandatory Skill Read (Every Task)
Before starting any task in this workspace (feature, bugfix, refactor, UI update, or configuration change), you **MUST** read:
- `.skill/project-workflow/SKILL.md`

If you need UI or project convention details, also read:
- `.skill/project-workflow/references/project-conventions.md`

## 2. Mandatory Plan & Approval Gate (Every Task)
You **MUST** create a clear Plan and **wait for explicit user approval** before making any code or file modifications.

- **Allowed before approval:** Reading files, searching the codebase, inspecting configuration, and presenting the Plan.
- **Forbidden before approval:** Creating, editing, or deleting project source/config files, or running destructive/mutating commands.
- **Every Plan must include:**
  1. Goal and scope of the change.
  2. Exact files to be created, modified, or deleted.
  3. Step-by-step implementation approach.
  4. Verification steps (e.g., `npm run build` or specific checks).

Only proceed to implementation after the user approves the Plan.
