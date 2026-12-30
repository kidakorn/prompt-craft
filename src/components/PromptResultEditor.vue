<script setup>
import { ref, computed } from 'vue'
import {
  Copy,
  Check,
  RotateCcw,
  FileText,
  Layers,
  Pencil,
  Send,
  Clapperboard,
} from '@lucide/vue'
import { toast } from 'vue-sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { QUICK_REFINEMENTS } from '@/data/promptOptions'

const props = defineProps({
  sections: {
    type: Array,
    required: true,
  },
  assembledPrompt: {
    type: String,
    required: true,
  },
  rawPrompt: {
    type: String,
    required: true,
  },
  isRawMode: {
    type: Boolean,
    default: false,
  },
  fromHistory: Boolean,
  hasGenerated: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  'update:isRawMode',
  'update:rawPrompt',
  'reset-section',
  'reset-all',
  'quick-refine',
])

const customFixNote = ref('')
const copied = ref(false)
const activeTab = ref('sections')

const finalPrompt = computed(() =>
  props.isRawMode ? props.rawPrompt : props.assembledPrompt
)

async function copyPrompt() {
  if (!finalPrompt.value.trim()) {
    toast.error('ยังไม่มีข้อความสำหรับคัดลอก')
    return
  }
  try {
    await navigator.clipboard.writeText(finalPrompt.value)
  } catch {
    toast.error('คัดลอกไม่สำเร็จ กรุณาคัดลอกจากช่องข้อความ')
    return
  }
  copied.value = true
  toast.success('คัดลอก Prompt พร้อมใช้งานแล้ว')
  setTimeout(() => {
    copied.value = false
  }, 1800)
}

function submitCustomFix() {
  if (!customFixNote.value.trim()) return
  emit('quick-refine', 'custom', customFixNote.value)
  customFixNote.value = ''
}

function sendToGemini() {
  const text = finalPrompt.value.trim()
  if (!text) {
    toast.error('ยังไม่มีข้อความสำหรับส่งไป Gemini')
    return
  }
  // Copy first so the prompt can be pasted even if Gemini does not
  // prefill it from the (unofficial) deep link.
  navigator.clipboard?.writeText(text)
  const url = `https://gemini.google.com/app?prompt_text=${encodeURIComponent(text)}`
  window.open(url, '_blank', 'noopener,noreferrer')
  toast.success('คัดลอก Prompt แล้วเปิด Gemini — หากไม่ขึ้นอัตโนมัติให้กดวาง (Ctrl+V)')
}
</script>

<template>
  <Card>
    <CardHeader class="pb-3">
      <div class="flex items-center justify-between gap-2">
        <div>
          <CardTitle class="flex items-center gap-2 text-base">
            <FileText class="size-4 text-primary" />
            {{ fromHistory ? 'Prompt จากประวัติ' : 'ตัวแก้ไข Prompt' }}
          </CardTitle>
          <CardDescription>
            แก้ไขจุดที่ไม่ตรงสโคป แล้วคัดลอกไปวางใน AI ได้ทันที
          </CardDescription>
        </div>
        <Button
          v-if="hasGenerated"
          type="button"
          variant="ghost"
          size="sm"
          class="h-8 gap-1 rounded-full text-xs"
          @click="emit('reset-all')"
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
        <FileText class="size-6 mx-auto opacity-60" />
        <p class="text-sm font-medium text-foreground">ยังไม่ได้สร้าง Prompt</p>
        <p class="text-xs">กรอกข้อมูลในฟอร์มแล้วกดปุ่ม "สร้าง Prompt"</p>
      </div>

      <template v-else>
        <!-- Unified Final Prompt Box + Copy Button -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <Label for="final-prompt" class="text-sm font-semibold">ข้อความ Prompt</Label>
            <Badge variant="outline" class="text-[11px]">
              {{ finalPrompt.length }} ตัวอักษร
            </Badge>
          </div>

          <Textarea
            id="final-prompt"
            :model-value="finalPrompt"
            rows="6"
            class="bg-muted/40 text-sm leading-relaxed"
            @update:model-value="(val) => {
              emit('update:isRawMode', true)
              emit('update:rawPrompt', val)
            }"
          />

          <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              size="lg"
              class="min-h-11 w-full gap-2 rounded-lg font-semibold"
              @click="copyPrompt"
            >
              <Check v-if="copied" class="size-4" />
              <Copy v-else class="size-4" />
              {{ copied ? 'คัดลอกเรียบร้อยแล้ว' : 'คัดลอก Prompt ไปใช้งาน' }}
            </Button>
            <Button
              type="button"
              size="lg"
              variant="secondary"
              class="w-full gap-2 rounded-lg"
              @click="sendToGemini"
            >
              <Clapperboard class="size-4" />
              เปิด Gemini
            </Button>
          </div>
        </div>

        <Separator v-if="!fromHistory" />

        <p v-if="!fromHistory && isRawMode" class="text-sm text-muted-foreground">
          กำลังแก้ข้อความรวม หากกลับไปแก้รายส่วน ข้อความรวมที่แก้ไว้จะถูกแทนที่
        </p>
        <Button
          v-if="!fromHistory && isRawMode"
          type="button"
          variant="outline"
          @click="emit('update:isRawMode', false)"
        >
          กลับไปใช้ข้อความจากรายส่วน
        </Button>
        <Tabs v-if="!fromHistory && !isRawMode" v-model="activeTab">
          <TabsList class="grid w-full grid-cols-2">
            <TabsTrigger value="sections" class="gap-1.5 text-xs">
              <Layers class="size-3.5" />
              แก้รายส่วน
            </TabsTrigger>
            <TabsTrigger value="quick" class="gap-1.5 text-xs">
              <Pencil class="size-3.5" />
              ปรับด่วน
            </TabsTrigger>
          </TabsList>

          <!-- Section-by-Section Editor -->
          <TabsContent value="sections" class="space-y-2.5 pt-3">
            <div
              v-for="sec in sections"
              :key="sec.id"
              class="border rounded-md p-2.5 space-y-1.5"
              :class="!sec.enabled ? 'opacity-50 bg-muted/40' : ''"
            >
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <Switch v-model="sec.enabled" />
                  <Label class="text-xs font-medium">{{ sec.label }}</Label>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  class="h-6 px-2 text-xs text-muted-foreground"
                  @click="emit('reset-section', sec.id)"
                >
                  <RotateCcw class="size-3 mr-1" />
                  รีเซ็ต
                </Button>
              </div>
              <Textarea
                v-model="sec.content"
                rows="2"
                :disabled="!sec.enabled"
                class="text-xs"
              />
            </div>
          </TabsContent>

          <!-- Quick Fix Bar -->
          <TabsContent value="quick" class="space-y-3 pt-3">
            <div class="flex flex-wrap gap-1.5">
              <Button
                v-for="item in QUICK_REFINEMENTS"
                :key="item.id"
                type="button"
                variant="outline"
                size="sm"
                class="h-7 rounded-full text-xs"
                @click="emit('quick-refine', item.id)"
              >
                {{ item.label }}
              </Button>
            </div>

            <div class="flex gap-2">
              <Input
                v-model="customFixNote"
                class="h-8 text-xs"
                placeholder="พิมพ์คำสั่งเพิ่มเติม เช่น เน้นโทนสีพาสเทล..."
                @keyup.enter="submitCustomFix"
              />
              <Button type="button" size="sm" variant="secondary" class="h-8 gap-1" @click="submitCustomFix">
                <Send class="size-3" />
                เพิ่ม
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </template>
    </CardContent>
  </Card>
</template>
