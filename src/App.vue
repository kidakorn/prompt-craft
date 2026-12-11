<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { Wand2, Sun, Moon, RotateCcw, History, Trash2, Database } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { Toaster } from '@/components/ui/sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import PromptScopeForm from '@/components/PromptScopeForm.vue'
import PromptResultEditor from '@/components/PromptResultEditor.vue'
import {
  buildPromptSections,
  assemblePrompt,
  applyQuickRefinement,
} from '@/lib/promptBuilder'
import {
  fetchPrompts,
  createPromptRecord,
  deletePromptRecord,
} from '@/lib/promptApi'

const HISTORY_KEY = 'promptcraft_history_v1'
const THEME_KEY = 'promptcraft_theme_v1'

function createDefaultForm() {
  return {
    mode: 'image',
    contentPreset: 'product',
    subject: '',
    style: 'photorealistic',
    aspectRatio: '9:16',
    isProductMode: false,
    productImages: [],
    productName: '',
    productHighlights: '',
    animeEnabled: false,
    animeStyle: 'anime-cinematic',
    characterDesc: '',
    footballScene: 'anfield-night',
    kitChoice: 'home',
    referenceImages: [],
    mascotEnabled: false,
    playerProfile: 'szoboszlai',
    playerCelebration: 'knee-slide',
    includeRealName: false,
    cameraMovement: 'slow-push',
    enableVoiceover: true,
    voicePersona: 'female-friendly',
    voiceScript: '',
  }
}

const form = reactive(createDefaultForm())
const isDark = ref(initTheme())
const sections = ref([])
const rawPrompt = ref('')
const isRawMode = ref(false)
const hasGenerated = ref(false)
const history = ref(loadLocalHistory())
const isDbConnected = ref(false)

const assembledPrompt = computed(() => assemblePrompt(sections.value))

// Keep rawPrompt synced when editing individual sections
watch(assembledPrompt, (val) => {
  if (!isRawMode.value) {
    rawPrompt.value = val
  }
})

onMounted(async () => {
  await syncFromDatabase()
})

function loadLocalHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function persistLocalHistory() {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value))
  } catch {
    // Ignore storage quota errors
  }
}

function formatTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
}

async function syncFromDatabase() {
  try {
    const rows = await fetchPrompts()
    isDbConnected.value = true
    history.value = rows.map((row) => ({
      ...row,
      ratio: row.aspectRatio,
      createdAt: formatTime(row.createdAt),
    }))
  } catch {
    isDbConnected.value = false
  }
}

async function saveHistory(promptText) {
  if (!promptText.trim()) return

  if (isDbConnected.value) {
    try {
      const saved = await createPromptRecord({
        mode: form.mode,
        subject: form.subject,
        style: form.style,
        aspectRatio: form.aspectRatio,
        isProductMode: form.isProductMode,
        productName: form.productName,
        productHighlights: form.productHighlights,
        cameraMovement: form.cameraMovement,
        enableVoiceover: form.enableVoiceover,
        voicePersona: form.voicePersona,
        voiceScript: form.voiceScript,
        finalPrompt: promptText,
      })
      history.value = [
        {
          ...saved,
          ratio: saved.aspectRatio,
          createdAt: formatTime(saved.createdAt),
        },
        ...history.value.slice(0, 19),
      ]
      return
    } catch {
      isDbConnected.value = false
    }
  }

  // Fallback to localStorage when API / Neon DB is not active
  const entry = {
    id: Date.now(),
    mode: form.mode,
    preset: form.contentPreset,
    ratio: form.aspectRatio,
    text: promptText,
    createdAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
  }
  history.value = [entry, ...history.value.slice(0, 4)]
  persistLocalHistory()
}

async function removeHistoryItem(id) {
  if (isDbConnected.value) {
    try {
      await deletePromptRecord(id)
    } catch {
      toast.error('ลบข้อมูลจากฐานข้อมูลไม่สำเร็จ')
      return
    }
  }
  history.value = history.value.filter((item) => item.id !== id)
  if (!isDbConnected.value) persistLocalHistory()
}

function loadFromHistory(item) {
  rawPrompt.value = item.text
  isRawMode.value = true
  hasGenerated.value = true
  toast.info('โหลด Prompt จากประวัติแล้ว')
}

// Load saved theme from localStorage or fall back to system preference
function initTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    const dark = saved !== null
      ? saved === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches
    document.documentElement.classList.toggle('dark', dark)
    return dark
  } catch {
    return false
  }
}

function toggleTheme() {
  isDark.value = !isDark.value
  document.documentElement.classList.toggle('dark', isDark.value)
  try {
    localStorage.setItem(THEME_KEY, isDark.value ? 'dark' : 'light')
  } catch {
    // Ignore storage errors
  }
}

function handleModeChange(newMode) {
  form.mode = newMode
}

function handlePresetChange(preset) {
  form.contentPreset = preset
  if (preset === 'football-reel') {
    form.isProductMode = false
    form.mode = 'video' // reels are always video, so the Voiceover card stays visible
  }
}

async function generatePrompt() {
  sections.value = buildPromptSections(form)
  isRawMode.value = false
  rawPrompt.value = assemblePrompt(sections.value)
  hasGenerated.value = true
  await saveHistory(rawPrompt.value)
  toast.success('สร้าง Prompt เรียบร้อยแล้ว')
}

function resetSection(sectionId) {
  const fresh = buildPromptSections(form).find((s) => s.id === sectionId)
  if (!fresh) return
  const target = sections.value.find((s) => s.id === sectionId)
  if (target) {
    target.content = fresh.content
    target.enabled = true
    toast.info(`รีเซ็ต "${target.label}" แล้ว`)
  }
}

function handleQuickRefine(actionId, customNote = '') {
  sections.value = applyQuickRefinement(sections.value, actionId, customNote)
  isRawMode.value = false
  rawPrompt.value = assemblePrompt(sections.value)
  toast.success('ปรับแก้ Prompt แล้ว')
}

function resetAll() {
  Object.assign(form, createDefaultForm())
  sections.value = []
  rawPrompt.value = ''
  isRawMode.value = false
  hasGenerated.value = false
  toast.info('รีเซ็ตข้อมูลทั้งหมดแล้ว')
}
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <Toaster position="top-right" rich-colors />

    <!-- Header -->
    <header class="border-b bg-card/60 backdrop-blur-sm sticky top-0 z-20">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div class="flex items-center gap-2.5">
          <div class="size-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
            <Wand2 class="size-4" />
          </div>
          <div>
            <h1 class="text-sm sm:text-base font-bold leading-none">PromptCraft Studio</h1>
            <p class="text-[11px] text-muted-foreground hidden sm:block">
              สินค้าปักตะกร้า • Liverpool Reel • โหมดอนิเมะ
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" class="h-8 gap-1.5 text-xs" @click="resetAll">
            <RotateCcw class="size-3.5" />
            เริ่มใหม่
          </Button>
          <Button type="button" variant="ghost" size="icon" class="size-8" @click="toggleTheme">
            <Sun v-if="isDark" class="size-4" />
            <Moon v-else class="size-4" />
          </Button>
        </div>
      </div>
    </header>

    <!-- Main 2-Column Workspace -->
    <main class="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-7">
          <PromptScopeForm
            :form="form"
            @generate="generatePrompt"
            @mode-change="handleModeChange"
            @preset-change="handlePresetChange"
          />
        </div>

        <div class="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          <PromptResultEditor
            :sections="sections"
            :assembled-prompt="assembledPrompt"
            :raw-prompt="rawPrompt"
            :is-raw-mode="isRawMode"
            :has-generated="hasGenerated"
            @update:is-raw-mode="(v) => (isRawMode = v)"
            @update:raw-prompt="(v) => (rawPrompt = v)"
            @reset-section="resetSection"
            @reset-all="generatePrompt"
            @quick-refine="handleQuickRefine"
          />

          <!-- Prompt History (Neon DB or Local Fallback) -->
          <Card v-if="history.length > 0">
            <CardHeader class="py-3">
              <div class="flex items-center justify-between gap-2">
                <CardTitle class="flex items-center gap-2 text-sm">
                  <History class="size-4 text-muted-foreground" />
                  ประวัติล่าสุด
                </CardTitle>
                <Badge :variant="isDbConnected ? 'default' : 'outline'" class="gap-1 text-[10px]">
                  <Database class="size-3" />
                  {{ isDbConnected ? 'Neon DB' : 'Local' }}
                </Badge>
              </div>
            </CardHeader>
            <CardContent class="space-y-2 pt-0">
              <div
                v-for="item in history"
                :key="item.id"
                class="flex items-start gap-2 border rounded-md p-2 hover:bg-accent/50 transition-colors"
              >
                <button
                  type="button"
                  class="flex-1 text-left space-y-1 min-w-0"
                  @click="loadFromHistory(item)"
                >
                  <div class="flex items-center gap-1.5">
                    <Badge variant="secondary" class="text-[10px] uppercase">{{ item.mode }}</Badge>
                    <Badge v-if="item.preset === 'football-reel'" variant="default" class="text-[10px]">Liverpool</Badge>
                    <Badge v-if="item.ratio" variant="outline" class="text-[10px]">{{ item.ratio }}</Badge>
                    <span class="text-[10px] text-muted-foreground ml-auto">{{ item.createdAt }}</span>
                  </div>
                  <p class="text-xs text-muted-foreground line-clamp-2">{{ item.text }}</p>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  class="size-6 shrink-0 text-muted-foreground hover:text-destructive"
                  @click="removeHistoryItem(item.id)"
                >
                  <Trash2 class="size-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  </div>
</template>
