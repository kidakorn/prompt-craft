<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { Wand2, Sun, Moon, RotateCcw, History, Trash2 } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { Toaster } from '@/components/ui/sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import PromptScopeForm from '@/components/PromptScopeForm.vue'
import PromptResultEditor from '@/components/PromptResultEditor.vue'
import StoryResultEditor from '@/components/StoryResultEditor.vue'
import {
  buildPromptSections,
  assemblePrompt,
  applyQuickRefinement,
  buildStoryPrompts,
  assembleStoryPrompts,
} from '@/lib/promptBuilder'
import {
  fetchPrompts,
  createPromptRecord,
  deletePromptRecord,
} from '@/lib/promptApi'

const HISTORY_KEY = 'promptcraft_history_v1'
const THEME_KEY = 'promptcraft_theme_v1'

function createEmptyEpisodes(count) {
  return Array.from({ length: count }, () => ({ scene: '', narration: '' }))
}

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
    reelCelebration: 'none',
    includeRealName: false,
    cameraMovement: 'slow-push',
    enableVoiceover: true,
    voicePersona: 'female-friendly',
    voiceScript: '',
    storyGenre: 'liverpool',
    storyPremise: '',
    storyCharacter: '',
    storyEpisodeCount: 3,
    storyEpisodes: createEmptyEpisodes(3),
  }
}

const form = reactive(createDefaultForm())
const isDark = ref(initTheme())
const sections = ref([])
const storyPrompts = ref([])
const rawPrompt = ref('')
const isRawMode = ref(false)
const hasGenerated = ref(false)
const hasGeneratedStory = ref(false)
const localHistory = ref(loadLocalHistory())
const onlineHistory = ref([])
const history = computed(() => [...localHistory.value, ...onlineHistory.value])
const resultHeading = ref(null)
const fromHistory = ref(false)
const storyResult = computed(() => form.contentPreset === 'story' && !fromHistory.value)
const generatedForm = ref('')
const generatedText = ref('')
const formChanged = computed(() => generatedForm.value && JSON.stringify(form) !== generatedForm.value)
const edited = computed(() => {
  if (hasGeneratedStory.value) return assembleStoryPrompts(storyPrompts.value) !== generatedText.value
  if (!hasGenerated.value) return false
  return (isRawMode.value ? rawPrompt.value : assembledPrompt.value) !== generatedText.value
})

function confirmReplace() {
  return !edited.value || window.confirm('แทนที่ Prompt ที่แก้ไขอยู่หรือไม่?')
}

async function focusResult() {
  await nextTick()
  resultHeading.value?.focus()
}
const isDbConnected = ref(false)

const assembledPrompt = computed(() => assemblePrompt(sections.value))

// Keep rawPrompt synced when editing individual sections
watch(assembledPrompt, (val) => {
  if (!isRawMode.value) {
    rawPrompt.value = val
  }
})

// Resize the episode list when the episode count changes
watch(
  () => form.storyEpisodeCount,
  (count) => {
    const current = form.storyEpisodes || []
    const next = Array.from({ length: count }, (_, i) => current[i] || { scene: '', narration: '' })
    form.storyEpisodes.splice(0, form.storyEpisodes.length, ...next)
  }
)

onMounted(() => {
  syncFromDatabase()
  window.addEventListener('online', syncFromDatabase)
})
onUnmounted(() => window.removeEventListener('online', syncFromDatabase))

function loadLocalHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    const rows = raw ? JSON.parse(raw) : []
    return Array.isArray(rows) ? rows.map((row) => ({ ...row, local: true })) : []
  } catch {
    return []
  }
}

function persistLocalHistory() {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(localHistory.value))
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
    onlineHistory.value = rows.map((row) => ({
      ...row,
      ratio: row.aspectRatio,
      createdAt: formatTime(row.createdAt),
    }))
  } catch {
    isDbConnected.value = false
  }
}

async function saveHistory(promptText, { mode, subject } = {}) {
  if (!promptText.trim()) return

  const effectiveMode = mode || form.mode
  const effectiveSubject = subject !== undefined ? subject : form.subject

  const { contentPreset, aspectRatio } = form
  if (isDbConnected.value) {
    try {
      const saved = await createPromptRecord({
        mode: effectiveMode,
        subject: effectiveSubject,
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
      onlineHistory.value = [
        {
          ...saved,
          ratio: saved.aspectRatio,
          createdAt: formatTime(saved.createdAt),
        },
        ...onlineHistory.value.slice(0, 19),
      ]
      return
    } catch {
      isDbConnected.value = false
    }
  }

  // Fallback to localStorage when API / Neon DB is not active
  const entry = {
    id: globalThis.crypto?.randomUUID?.() ?? Date.now(),
    local: true,
    mode: effectiveMode,
    preset: contentPreset,
    ratio: aspectRatio,
    text: promptText,
    createdAt: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
  }
  localHistory.value = [entry, ...localHistory.value.slice(0, 4)]
  persistLocalHistory()
}

async function removeHistoryItem(item) {
  if (item.local) {
    localHistory.value = localHistory.value.filter(({ id }) => id !== item.id)
    persistLocalHistory()
    return
  }
  try {
    await deletePromptRecord(item.id)
    onlineHistory.value = onlineHistory.value.filter(({ id }) => id !== item.id)
  } catch {
    toast.error('ลบรายการจากประวัติออนไลน์ไม่สำเร็จ')
  }
}

function loadFromHistory(item) {
  if (!confirmReplace()) return
  fromHistory.value = true
  sections.value = []
  storyPrompts.value = []
  hasGeneratedStory.value = false
  rawPrompt.value = item.text
  generatedText.value = item.text
  generatedForm.value = ''
  isRawMode.value = true
  hasGenerated.value = true
  focusResult()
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
  if (preset === form.contentPreset) return
  if (fromHistory.value) {
    if (!confirmReplace()) return
    fromHistory.value = false
    hasGenerated.value = false
    rawPrompt.value = ''
    isRawMode.value = false
    generatedText.value = ''
  }
  form.contentPreset = preset
  if (preset === 'football-reel') {
    form.isProductMode = false
    form.mode = 'video' // reels are always video, so the Voiceover card stays visible
  } else if (preset === 'story') {
    form.isProductMode = false
    form.mode = 'video' // story clips are always video
    form.aspectRatio = '9:16' // story clips are always vertical for stitching
  }
}

async function generatePrompt() {
  if (!confirmReplace()) return
  fromHistory.value = false
  generatedForm.value = JSON.stringify(form)
  if (form.contentPreset === 'story') {
    storyPrompts.value = buildStoryPrompts(form)
    hasGeneratedStory.value = true
    hasGenerated.value = false
    const combined = assembleStoryPrompts(storyPrompts.value)
    generatedText.value = combined
    focusResult()
    await saveHistory(combined, { mode: 'story', subject: form.storyPremise })
    toast.success('สร้าง Prompt เนื้อเรื่องเรียบร้อยแล้ว')
    return
  }

  hasGeneratedStory.value = false
  sections.value = buildPromptSections(form)
  isRawMode.value = false
  rawPrompt.value = assemblePrompt(sections.value)
  hasGenerated.value = true
  generatedText.value = rawPrompt.value
  focusResult()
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
  if (!confirmReplace()) return
  fromHistory.value = false
  generatedText.value = ''
  generatedForm.value = ''
  Object.assign(form, createDefaultForm())
  sections.value = []
  storyPrompts.value = []
  rawPrompt.value = ''
  isRawMode.value = false
  hasGenerated.value = false
  hasGeneratedStory.value = false
  toast.info('รีเซ็ตข้อมูลทั้งหมดแล้ว')
}
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <Toaster position="top-right" rich-colors :offset="{ top: 76, right: 16 }" />

    <!-- Header -->
    <header class="relative sticky top-0 z-20 border-b bg-card/95 backdrop-blur-md">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="size-8 rounded-lg bg-primary text-primary-foreground grid place-items-center">
            <Wand2 class="size-5" />
          </div>
          <h1 class="font-display text-sm font-semibold sm:text-base">Prompt Craft</h1>
        </div>

        <div class="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" class="h-9 gap-1.5 rounded-full text-xs" @click="resetAll">
            <RotateCcw class="size-3.5" />
            เริ่มใหม่
          </Button>
          <Button type="button" variant="ghost" size="icon" class="size-9 rounded-full" :aria-label="isDark ? 'เปิดโหมดสว่าง' : 'เปิดโหมดมืด'" @click="toggleTheme">
            <Sun v-if="isDark" class="size-4" />
            <Moon v-else class="size-4" />
          </Button>
        </div>
      </div>
    </header>

    <!-- Main 2-Column Workspace -->
    <main class="relative max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div class="mb-6 border-b pb-5">
        <h2 class="font-display text-2xl font-semibold sm:text-3xl">สร้าง Prompt</h2>
        <p class="mt-1 text-sm text-muted-foreground">สำหรับภาพ วิดีโอ และเนื้อเรื่องหลายตอน</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div class="min-w-0 lg:col-span-7">
          <PromptScopeForm
            :form="form"
            @generate="generatePrompt"
            @mode-change="handleModeChange"
            @preset-change="handlePresetChange"
          />
        </div>

        <section aria-labelledby="result-heading" class="min-w-0 space-y-4 lg:col-span-5">
          <h2 id="result-heading" ref="resultHeading" tabindex="-1" class="scroll-mt-20 rounded-sm text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring">ผลลัพธ์</h2>
          <p v-if="formChanged && (storyResult ? hasGeneratedStory : hasGenerated)" role="status" class="rounded-lg border border-primary/30 bg-accent px-3 py-2 text-sm">
            ข้อมูลในฟอร์มเปลี่ยนแล้ว กดสร้างใหม่เพื่ออัปเดต Prompt
          </p>
          <StoryResultEditor
            v-if="storyResult"
            :episodes="storyPrompts"
            :has-generated="hasGeneratedStory"
            @regenerate="generatePrompt"
          />
          <PromptResultEditor
            v-else
            :sections="sections"
            :assembled-prompt="assembledPrompt"
            :raw-prompt="rawPrompt"
            :is-raw-mode="isRawMode"
            :has-generated="hasGenerated"
            :from-history="fromHistory"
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
              </div>
            </CardHeader>
            <CardContent class="space-y-2 pt-0">
              <div
                v-for="item in history"
                :key="`${item.local ? 'local' : 'online'}-${item.id}`"
                class="flex items-start gap-2 border rounded-xl p-2.5 hover:bg-accent/50 transition-colors"
              >
                <button
                  type="button"
                  class="min-w-0 flex-1 space-y-1 rounded-md text-left focus-visible:outline-2 focus-visible:outline-ring"
                  @click="loadFromHistory(item)"
                >
                  <div class="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary" class="rounded-full text-[10px] uppercase">{{ item.mode }}</Badge>
                    <Badge v-if="item.preset === 'football-reel'" variant="default" class="rounded-full text-[10px]">Liverpool</Badge>
                    <Badge v-if="item.mode === 'story' || item.preset === 'story'" variant="default" class="rounded-full text-[10px]">Story</Badge>
                    <Badge v-if="item.ratio" variant="outline" class="rounded-full text-[10px]">{{ item.ratio }}</Badge>
                    <span class="text-[10px] text-muted-foreground ml-auto">{{ item.createdAt }}</span>
                  </div>
                  <p class="line-clamp-2 break-words text-sm">{{ item.text }}</p>
                  <p class="text-xs text-muted-foreground">{{ item.local ? 'เก็บบนอุปกรณ์นี้' : 'เก็บออนไลน์' }}</p>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  class="size-11 shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label="ลบ Prompt จากประวัติ"
                  @click="removeHistoryItem(item)"
                >
                  <Trash2 class="size-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  </div>
</template>
