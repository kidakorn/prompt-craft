<script setup>
import { ref } from 'vue'
import {
  Image as ImageIcon,
  Video,
  ShoppingBag,
  Upload,
  X,
  Mic,
  Wand2,
  SlidersHorizontal,
} from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  VISUAL_STYLES,
  ASPECT_RATIOS,
  VIDEO_CAMERA_MOVEMENTS,
  VOICEOVER_PERSONAS,
} from '@/data/promptOptions'

const props = defineProps({
  form: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['generate', 'mode-change'])

const fileInputRef = ref(null)
const isDragging = ref(false)

// Handle image files for product reference
function handleFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'))
  for (const file of files) {
    const reader = new FileReader()
    reader.onload = (e) => {
      props.form.productImages.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        url: e.target?.result || '',
      })
    }
    reader.readAsDataURL(file)
  }
}

function onFileChange(event) {
  handleFiles(event.target.files)
  event.target.value = ''
}

function onDrop(event) {
  isDragging.value = false
  handleFiles(event.dataTransfer?.files)
}

function removeProductImage(id) {
  const idx = props.form.productImages.findIndex((img) => img.id === id)
  if (idx !== -1) props.form.productImages.splice(idx, 1)
}
</script>

<template>
  <div class="space-y-4">
    <Card>
      <CardHeader class="pb-3">
        <CardTitle class="flex items-center gap-2 text-base">
          <SlidersHorizontal class="size-4 text-primary" />
          กำหนดสโคป Prompt
        </CardTitle>
        <CardDescription>
          เลือกประเภท กรอกรายละเอียดที่ต้องการ แล้วกดสร้าง Prompt
        </CardDescription>
      </CardHeader>

      <CardContent class="space-y-4">
        <!-- Image / Video Mode -->
        <Tabs
          :model-value="form.mode"
          @update:model-value="(val) => emit('mode-change', val)"
        >
          <TabsList class="grid w-full grid-cols-2">
            <TabsTrigger value="image" class="gap-2">
              <ImageIcon class="size-4" />
              รูปภาพ (Image)
            </TabsTrigger>
            <TabsTrigger value="video" class="gap-2">
              <Video class="size-4" />
              วิดีโอ (Video)
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <!-- Main Subject -->
        <div class="space-y-1.5">
          <Label for="subject">สิ่งที่ต้องการให้ AI สร้าง (Subject & Scene)</Label>
          <Textarea
            id="subject"
            v-model="form.subject"
            rows="3"
            placeholder="เช่น หญิงสาวชาวไทยถือขวดเซรั่ม ยิ้มสดใส บนโต๊ะเครื่องแป้งมินิมอล แสงเช้าธรรมชาติ..."
          />
        </div>

        <!-- Essential Style & Aspect Ratio -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="space-y-1.5">
            <Label>สไตล์ภาพ (Style)</Label>
            <Select v-model="form.style">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="s in VISUAL_STYLES"
                  :key="s.value"
                  :value="s.value"
                >
                  {{ s.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-1.5">
            <Label>สัดส่วนภาพ (Aspect Ratio)</Label>
            <Select v-model="form.aspectRatio">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="ar in ASPECT_RATIOS"
                  :key="ar.value"
                  :value="ar.value"
                >
                  {{ ar.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <!-- Video-only Camera Movement -->
        <div v-if="form.mode === 'video'" class="space-y-1.5">
          <Label>การเคลื่อนกล้อง (Camera Movement)</Label>
          <Select v-model="form.cameraMovement">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="cm in VIDEO_CAMERA_MOVEMENTS"
                :key="cm.value"
                :value="cm.value"
              >
                {{ cm.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>

    <!-- Product Showcase / Affiliate Card -->
    <Card :class="form.isProductMode ? 'border-primary/50' : ''">
      <CardHeader class="py-3">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <ShoppingBag class="size-4 text-primary" />
            <div>
              <CardTitle class="text-sm">สินค้าปักตะกร้า (แนบรูปสินค้า)</CardTitle>
              <CardDescription class="text-xs">
                เปิดใช้งานเมื่อต้องการอ้างอิงรูปสินค้าจริง
              </CardDescription>
            </div>
          </div>
          <Switch v-model="form.isProductMode" />
        </div>
      </CardHeader>

      <CardContent v-if="form.isProductMode" class="space-y-3 pt-0">
        <!-- Drag & Drop Upload -->
        <div
          class="border border-dashed rounded-md p-3 text-center cursor-pointer transition-colors"
          :class="isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/60'"
          @click="fileInputRef?.click()"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="onDrop"
        >
          <input
            ref="fileInputRef"
            type="file"
            accept="image/*"
            multiple
            class="hidden"
            @change="onFileChange"
          />
          <Upload class="size-4 mx-auto mb-1 text-muted-foreground" />
          <p class="text-xs font-medium">คลิกหรือลากรูปสินค้ามาวางที่นี่</p>
        </div>

        <!-- Image Previews -->
        <div v-if="form.productImages.length > 0" class="grid grid-cols-4 gap-2">
          <div
            v-for="img in form.productImages"
            :key="img.id"
            class="relative border rounded-md overflow-hidden aspect-square bg-muted"
          >
            <img :src="img.url" :alt="img.name" class="w-full h-full object-cover" />
            <button
              type="button"
              class="absolute top-1 right-1 bg-background/80 hover:bg-destructive hover:text-destructive-foreground rounded-full p-0.5"
              @click="removeProductImage(img.id)"
            >
              <X class="size-3" />
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="space-y-1">
            <Label for="productName" class="text-xs">ชื่อสินค้า</Label>
            <Input
              id="productName"
              v-model="form.productName"
              placeholder="เช่น เซรั่มวิตามินซี"
            />
          </div>
          <div class="space-y-1">
            <Label for="productHighlights" class="text-xs">จุดเด่นที่ต้องการเน้น</Label>
            <Input
              id="productHighlights"
              v-model="form.productHighlights"
              placeholder="เช่น โลโก้ชัด ขวดสีส้มใส"
            />
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Video Voiceover Card (Video Mode Only) -->
    <Card v-if="form.mode === 'video'" :class="form.enableVoiceover ? 'border-primary/50' : ''">
      <CardHeader class="py-3">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <Mic class="size-4 text-primary" />
            <div>
              <CardTitle class="text-sm">เสียงพากย์วิดีโอ (Voiceover)</CardTitle>
              <CardDescription class="text-xs">
                ระบุโทนเสียงและบทพูดเพื่อรวมใน Prompt วิดีโอ
              </CardDescription>
            </div>
          </div>
          <Switch v-model="form.enableVoiceover" />
        </div>
      </CardHeader>

      <CardContent v-if="form.enableVoiceover" class="space-y-3 pt-0">
        <div class="space-y-1">
          <Label class="text-xs">โทนเสียงผู้พากย์</Label>
          <Select v-model="form.voicePersona">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="vp in VOICEOVER_PERSONAS"
                :key="vp.value"
                :value="vp.value"
              >
                {{ vp.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="space-y-1">
          <Label for="voiceScript" class="text-xs">บทพากย์ (Script)</Label>
          <Textarea
            id="voiceScript"
            v-model="form.voiceScript"
            rows="2"
            placeholder="เช่น ตัวนี้ใช้ดีมาก ผิวใสขึ้นจริง กดตะกร้าด้านล่างได้เลย!"
          />
        </div>
      </CardContent>
    </Card>

    <Button type="button" size="lg" class="w-full gap-2" @click="emit('generate')">
      <Wand2 class="size-4" />
      สร้าง Prompt
    </Button>
  </div>
</template>
