<script setup>
import { ref, watch } from 'vue'
import {
  Copy,
  Check,
  RotateCcw,
  FileText,
  Clapperboard,
  BookOpen,
} from '@lucide/vue'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { assembleStoryPrompts } from '@/lib/promptBuilder'

const props = defineProps({
  episodes: {
    type: Array,
    required: true,
  },
  hasGenerated: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['regenerate'])

const activeEpisode = ref('1')
const copied = ref(false)
const copiedAll = ref(false)

// Jump back to the first episode whenever the story is regenerated
watch(
  () => props.episodes,
  (eps) => {
    if (eps.length > 0) activeEpisode.value = String(eps[0].number)
  }
)

async function copyEpisode(ep) {
  if (!ep.prompt.trim()) {
    toast.error('ยังไม่มีข้อความสำหรับคัดลอก')
    return
  }
  await navigator.clipboard.writeText(ep.prompt)
  copied.value = true
  toast.success(`คัดลอกตอนที่ ${ep.number} แล้ว`)
  setTimeout(() => {
    copied.value = false
  }, 1800)
}

async function copyAll() {
  const text = assembleStoryPrompts(props.episodes)
  if (!text.trim()) {
    toast.error('ยังไม่มีข้อความสำหรับคัดลอก')
    return
  }
  await navigator.clipboard.writeText(text)
  copiedAll.value = true
  toast.success('คัดลอกทุกตอนพร้อมใช้งานแล้ว')
  setTimeout(() => {
    copiedAll.value = false
  }, 1800)
}

function sendToGemini(ep) {
  const text = ep.prompt.trim()
  if (!text) {
    toast.error('ยังไม่มีข้อความสำหรับส่งไป Gemini')
    return
  }
  // Copy first so the prompt can be pasted even if Gemini does not prefill it
  navigator.clipboard?.writeText(text)
  const url = `https://gemini.google.com/app?prompt_text=${encodeURIComponent(text)}`
  window.open(url, '_blank', 'noopener,noreferrer')
  toast.success(`คัดลอกตอนที่ ${ep.number} แล้วเปิด Gemini — หากไม่ขึ้นอัตโนมัติให้กดวาง (Ctrl+V)`)
}
</script>

<template>
  <Card>
    <CardHeader class="pb-3">
      <div class="flex items-center justify-between gap-2">
        <div>
          <CardTitle class="flex items-center gap-2 text-base">
            <FileText class="size-4 text-primary" />
            Prompt เนื้อเรื่อง (Story Mode)
          </CardTitle>
          <CardDescription>
            เจนวิดีโอทีละตอน (~10 วิ) แล้วนำมาเรียงต่อกัน
          </CardDescription>
        </div>
        <Button
          v-if="hasGenerated"
          type="button"
          variant="ghost"
          size="sm"
          class="h-8 gap-1 rounded-full text-xs"
          @click="emit('regenerate')"
        >
          <RotateCcw class="size-3.5" />
          สร้างใหม่
        </Button>
      </div>
    </CardHeader>

    <CardContent class="space-y-4">
      <!-- Empty State -->
      <div
        v-if="!hasGenerated"
        class="border border-dashed rounded-2xl p-8 text-center text-muted-foreground space-y-2"
      >
        <BookOpen class="size-6 mx-auto opacity-60" />
        <p class="text-sm font-medium text-foreground">ยังไม่ได้สร้าง Prompt เนื้อเรื่อง</p>
        <p class="text-xs">กรอกเรื่องย่อและบทพากย์แต่ละตอน แล้วกดปุ่ม "สร้าง Prompt"</p>
      </div>

      <template v-else>
        <Tabs :model-value="activeEpisode" @update:model-value="(v) => (activeEpisode = v)">
          <TabsList class="grid w-full" :style="{ gridTemplateColumns: `repeat(${episodes.length}, minmax(0, 1fr))` }">
            <TabsTrigger
              v-for="ep in episodes"
              :key="ep.number"
              :value="String(ep.number)"
              class="gap-1.5 text-xs"
            >
              ตอนที่ {{ ep.number }}
            </TabsTrigger>
          </TabsList>

          <TabsContent
            v-for="ep in episodes"
            :key="ep.number"
            :value="String(ep.number)"
            class="space-y-3 pt-3"
          >
            <div class="flex items-center justify-between">
              <Badge variant="outline" class="text-[11px]">
                ตอนที่ {{ ep.number }} / {{ episodes.length }} · {{ ep.prompt.length }} ตัวอักษร
              </Badge>
            </div>

            <Textarea
              v-model="ep.prompt"
              rows="8"
              class="text-sm leading-relaxed"
            />

            <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button
                type="button"
                size="lg"
                class="w-full gap-2 rounded-full bg-gradient-to-r from-primary to-orange-500 text-primary-foreground shadow-playful transition-all hover:brightness-105 active:scale-[0.99]"
                @click="copyEpisode(ep)"
              >
                <Check v-if="copied" class="size-4" />
                <Copy v-else class="size-4" />
                คัดลอกตอนนี้
              </Button>
              <Button
                type="button"
                size="lg"
                variant="secondary"
                class="w-full gap-2 rounded-full"
                @click="sendToGemini(ep)"
              >
                <Clapperboard class="size-4" />
                ส่งไป Gemini สร้างวิดีโอ
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        <Button
          type="button"
          variant="outline"
          class="w-full gap-2 rounded-full"
          @click="copyAll"
        >
          <Check v-if="copiedAll" class="size-4" />
          <Copy v-else class="size-4" />
          คัดลอกทุกตอนรวมกัน
        </Button>
      </template>
    </CardContent>
  </Card>
</template>
