<script setup>
import { ref, computed } from 'vue'
import {
  Image as ImageIcon,
  Video,
  ShoppingBag,
  Upload,
  X,
  Mic,
  Wand2,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  UserRound,
  BookOpen,
  Layers,
  Check,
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
  ANIME_STYLES,
  FOOTBALL_SCENES,
  LIVERPOOL_KITS,
  PLAYER_CELEBRATIONS,
  LIVERPOOL_PLAYERS,
  STORY_EPISODE_COUNTS,
  STORY_GENRES,
} from '@/data/promptOptions'
import { splitStorySegments } from '@/lib/promptBuilder'

const props = defineProps({
  form: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['generate', 'mode-change', 'preset-change'])

const productFileInputRef = ref(null)
const referenceFileInputRef = ref(null)
const isDragging = ref(false)
const isReferenceDragging = ref(false)

const subjectPlaceholder = computed(() =>
  props.form.contentPreset === 'football-reel'
    ? 'เช่น นักเตะอนิเมะผมแดงฉลองประตูใต้แสงไฟสนามกลางคืน ฝูงชนโบกผ้าพันคอแดงขาว...'
    : 'เช่น หญิงสาวชาวไทยถือขวดเซรั่ม ยิ้มสดใส บนโต๊ะเครื่องแป้งมินิมอล แสงเช้าธรรมชาติ...'
)

// Pre-split the synopsis so each episode card can preview its derived scene
const storySegments = computed(() =>
  splitStorySegments(props.form.storyPremise, props.form.storyEpisodeCount)
)

const presets = [
  {
    value: 'product',
    title: 'สินค้าปักตะกร้า',
    desc: 'รีวิวสินค้า TikTok Shop',
    icon: ShoppingBag,
    iconClass: 'bg-accent text-primary',
  },
  {
    value: 'football-reel',
    title: 'Liverpool Reel',
    desc: 'คอนเทนต์เพจฟุตบอล',
    icon: Trophy,
    iconClass: 'bg-accent text-primary',
  },
  {
    value: 'story',
    title: 'Story Mode',
    desc: 'เนื้อเรื่องต่อเนื่อง 3–4 ตอน',
    icon: BookOpen,
    iconClass: 'bg-accent text-primary',
  },
]

// Handle image files for a target array (product or reference)
function handleFiles(fileList, target) {
  const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'))
  for (const file of files) {
    const reader = new FileReader()
    reader.onload = (e) => {
      target.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        url: e.target?.result || '',
      })
    }
    reader.readAsDataURL(file)
  }
}

function onProductFileChange(event) {
  handleFiles(event.target.files, props.form.productImages)
  event.target.value = ''
}

function onProductDrop(event) {
  isDragging.value = false
  handleFiles(event.dataTransfer?.files, props.form.productImages)
}

function onReferenceFileChange(event) {
  handleFiles(event.target.files, props.form.referenceImages)
  event.target.value = ''
}

function onReferenceDrop(event) {
  isReferenceDragging.value = false
  handleFiles(event.dataTransfer?.files, props.form.referenceImages)
}

function removeImage(target, id) {
  const idx = target.findIndex((img) => img.id === id)
  if (idx !== -1) target.splice(idx, 1)
}
</script>

<template>
  <div class="space-y-4">
    <!-- Content Preset -->
    <Card class="overflow-hidden">
      <CardHeader class="pb-3">
        <CardTitle class="flex items-center gap-2 text-base">
          <SlidersHorizontal class="size-4 text-primary" />
          ประเภทงาน
        </CardTitle>
        <CardDescription>
          เลือกประเภทคอนเทนต์เพื่อปรับฟอร์มและ Prompt ให้ตรงกับงาน
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            v-for="preset in presets"
            :key="preset.value"
            type="button"
            class="group relative grid grid-cols-[2.25rem_1fr] items-center gap-x-3 gap-y-1 rounded-xl border p-3 pr-8 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring sm:flex sm:flex-col sm:items-start sm:gap-2"
            :class="form.contentPreset === preset.value
              ? 'border-primary bg-accent'
              : 'border-border bg-card hover:border-primary/30 hover:bg-accent/40'"
            :aria-pressed="form.contentPreset === preset.value"
            @click="emit('preset-change', preset.value)"
          >
            <span
              class="flex size-9 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
              :class="preset.iconClass"
            >
              <component :is="preset.icon" class="size-5" />
            </span>
            <span class="text-sm font-semibold leading-tight">{{ preset.title }}</span>
            <span class="col-start-2 text-xs leading-snug text-muted-foreground">{{ preset.desc }}</span>
            <Check
              v-if="form.contentPreset === preset.value"
              class="absolute right-2.5 top-2.5 size-4 text-primary"
            />
          </button>
        </div>
      </CardContent>
    </Card>

    <Card v-if="form.contentPreset !== 'story'">
      <CardHeader class="pb-3">
        <CardTitle class="flex items-center gap-2 text-base">
          <Wand2 class="size-4 text-primary" />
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
            :placeholder="subjectPlaceholder"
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
            <p v-if="form.animeEnabled" class="text-[11px] text-muted-foreground">
              เปิดโหมดอนิเมะอยู่ — จะใช้สไตล์อนิเมะแทนตัวเลือกนี้
            </p>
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

    <!-- Anime Mode Card -->
    <details v-if="form.contentPreset !== 'story'" class="rounded-xl border bg-card">
      <summary class="cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring">
        ตัวเลือกเสริม · อนิเมะและภาพอ้างอิง
      </summary>
      <div class="p-2 pt-0">
        <Card
          v-if="form.contentPreset !== 'story'"
          :class="form.animeEnabled ? 'border-primary/50' : ''"
        >
          <CardHeader class="py-3">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <Sparkles class="size-4 text-primary" />
                <div>
                  <CardTitle class="text-sm">โหมดอนิเมะ (Anime Mode)</CardTitle>
                  <CardDescription class="text-xs">
                    แปลงเป็นตัวละครอนิเมะดั้งเดิม ไม่ลอกบุคคลจริง
                  </CardDescription>
                </div>
              </div>
              <Switch v-model="form.animeEnabled" />
            </div>
          </CardHeader>

          <CardContent v-if="form.animeEnabled" class="space-y-3 pt-0">
            <div class="space-y-1">
              <Label class="text-xs">สไตล์อนิเมะ (Anime Style)</Label>
              <Select v-model="form.animeStyle">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="a in ANIME_STYLES"
                    :key="a.value"
                    :value="a.value"
                  >
                    {{ a.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="space-y-1">
              <Label for="characterDesc" class="text-xs">รายละเอียดตัวละคร / ชุด / ฉาก</Label>
              <Textarea
                id="characterDesc"
                v-model="form.characterDesc"
                rows="2"
                placeholder="เช่น นักเตะอนิเมะผมแดง ใส่ชุดโทนแดงขาว ไม่ระบุชื่อ ไม่มีหมายเลขเสื้อ..."
              />
            </div>

            <!-- Person Reference Upload -->
            <div class="space-y-2">
              <div class="flex items-center gap-1.5">
                <UserRound class="size-3.5 text-muted-foreground" />
                <Label class="text-xs">รูปอ้างอิงบุคคล (ใช้เป็นแค่ท่าทาง/องค์ประกอบ)</Label>
              </div>
              <div
                class="border border-dashed rounded-md p-3 text-center cursor-pointer transition-colors"
                :class="isReferenceDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/60'"
                @click="referenceFileInputRef?.click()"
                @dragover.prevent="isReferenceDragging = true"
                @dragleave.prevent="isReferenceDragging = false"
                @drop.prevent="onReferenceDrop"
              >
                <input
                  ref="referenceFileInputRef"
                  type="file"
                  accept="image/*"
                  multiple
                  class="hidden"
                  @change="onReferenceFileChange"
                />
                <Upload class="size-4 mx-auto mb-1 text-muted-foreground" />
                <p class="text-xs font-medium">คลิกหรือลากรูปบุคคลมาวางที่นี่</p>
                <p class="text-[11px] text-muted-foreground mt-0.5">
                  ระบบจะสั่งให้ "รีสไตล์เป็นตัวละครอนิเมะ" ไม่ลอกใบหน้าจริง
                </p>
              </div>

              <div v-if="form.referenceImages.length > 0" class="grid grid-cols-4 gap-2">
                <div
                  v-for="img in form.referenceImages"
                  :key="img.id"
                  class="relative border rounded-md overflow-hidden aspect-square bg-muted"
                >
                  <img :src="img.url" :alt="img.name" class="w-full h-full object-cover" />
                  <button
                    type="button"
                    class="absolute top-1 right-1 bg-background/80 hover:bg-destructive hover:text-destructive-foreground rounded-full p-0.5"
                    @click="removeImage(form.referenceImages, img.id)"
                  >
                    <X class="size-3" />
                  </button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- Product Showcase / Affiliate Card -->
      </div>
    </details>

    <Card v-if="form.contentPreset === 'product'" :class="form.isProductMode ? 'border-primary/50' : ''">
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
          @click="productFileInputRef?.click()"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="onProductDrop"
        >
          <input
            ref="productFileInputRef"
            type="file"
            accept="image/*"
            multiple
            class="hidden"
            @change="onProductFileChange"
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
              @click="removeImage(form.productImages, img.id)"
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

    <!-- Football Reel Card -->
    <Card v-if="form.contentPreset === 'football-reel'">
      <CardHeader class="py-3">
        <div class="flex items-center gap-2">
          <Trophy class="size-4 text-primary" />
          <div>
            <CardTitle class="text-sm">Liverpool Reel (ฟุตบอล)</CardTitle>
            <CardDescription class="text-xs">
              เลือกฉาก และเปิดโหมดการ์ตูนนักเตะเพื่อเลี่ยงบุคคลจริง
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent class="space-y-4 pt-0">
        <div class="space-y-1">
          <Label class="text-xs">ฉากที่ต้องการ</Label>
          <Select v-model="form.footballScene">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="fs in FOOTBALL_SCENES"
                :key="fs.value"
                :value="fs.value"
              >
                {{ fs.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="space-y-1">
          <Label class="text-xs">ชุดแข่ง (Kit)</Label>
          <Select v-model="form.kitChoice">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="k in LIVERPOOL_KITS"
                :key="k.value"
                :value="k.value"
              >
                {{ k.label }}
              </SelectItem>
            </SelectContent>
          </Select>
          <p
            v-if="form.mascotEnabled && form.playerProfile === 'iraola'"
            class="text-[11px] text-muted-foreground"
          >
            เลือกหัวหน้าโค้ช — ระบบจะใช้ชุดโค้ชให้อัตโนมัติ
          </p>
        </div>

        <!-- Cartoon Player Mascot Mode -->
        <div
          class="border rounded-md p-3 space-y-3"
          :class="form.mascotEnabled ? 'border-primary/50 bg-primary/5' : 'border-border'"
        >
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <Sparkles class="size-4 text-primary" />
              <div>
                <Label class="text-xs font-medium">โหมดการ์ตูนนักเตะ (Cartoon Player)</Label>
                <p class="text-[11px] text-muted-foreground">
                  สร้างตัวละครการ์ตูนจากโปรไฟล์ ไม่ระบุชื่อ/ใบหน้าจริง
                </p>
              </div>
            </div>
            <Switch v-model="form.mascotEnabled" />
          </div>

          <template v-if="form.mascotEnabled">
            <div class="space-y-1">
              <Label class="text-xs">เลือกนักเตะ (เป็นแนวทาง ไม่ใส่ชื่อจริง)</Label>
              <Select v-model="form.playerProfile">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="p in LIVERPOOL_PLAYERS"
                    :key="p.value"
                    :value="p.value"
                  >
                    {{ p.name }} — {{ p.role }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="space-y-1">
              <Label for="reel-celebration" class="text-xs">ท่าฉลอง (ไม่บังคับ)</Label>
              <Select v-model="form.reelCelebration">
                <SelectTrigger id="reel-celebration">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">ไม่ระบุท่าฉลอง</SelectItem>
                  <SelectItem
                    v-for="c in PLAYER_CELEBRATIONS"
                    :key="c.value"
                    :value="c.value"
                  >
                    {{ c.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="flex items-center justify-between gap-2">
              <div>
                <Label class="text-xs font-medium">ใส่ชื่อนักเตะจริงใน Prompt</Label>
                <p class="text-[11px] text-muted-foreground">
                  เสี่ยงโดน Gemini บล็อก (บุคคลสาธารณะ)
                </p>
              </div>
              <Switch v-model="form.includeRealName" />
            </div>

            <div
              v-if="form.includeRealName"
              class="rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-2 text-[11px] text-amber-700 dark:text-amber-300"
            >
              เปิดใส่ชื่อจริงอยู่ — Gemini มีโอกาสปฏิเสธสูงมาก แนะนำปิดไว้
            </div>

            <div
              v-if="form.referenceImages.length > 0"
              class="rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-2 text-[11px] text-amber-700 dark:text-amber-300"
            >
              ตรวจพบรูปแนบ — ถ้าเป็นรูปนักเตะจริง Gemini อาจบล็อกจากตัวรูป แม้ prompt จะสั่งเป็นการ์ตูน แนะนำไม่แนบรูปจริงหรือเบลอหน้าก่อน
            </div>
          </template>
        </div>
      </CardContent>
    </Card>

    <!-- Video Voiceover Card (Video Mode Only) -->
    <Card
      v-if="form.mode === 'video' && form.contentPreset !== 'story'"
      :class="form.enableVoiceover ? 'border-primary/50' : ''"
    >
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

    <!-- Story Mode: Genre & Details -->
    <Card v-if="form.contentPreset === 'story'">
      <CardHeader class="pb-3">
        <CardTitle class="flex items-center gap-2 text-base">
          <BookOpen class="size-4 text-primary" />
          แนวเรื่อง & รายละเอียด (Genre)
        </CardTitle>
        <CardDescription>
          เลือกแนวเรื่องและรายละเอียดของเรื่อง
        </CardDescription>
      </CardHeader>

      <CardContent class="space-y-4">
        <!-- Story Genre -->
        <div class="space-y-1.5">
          <Label>แนวเรื่อง (Genre)</Label>
          <Select v-model="form.storyGenre">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="g in STORY_GENRES"
                :key="g.value"
                :value="g.value"
              >
                {{ g.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <!-- Genre-specific details -->
        <div v-if="form.storyGenre === 'liverpool'" class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1.5">
              <Label>ฉากที่ต้องการ</Label>
              <Select v-model="form.footballScene">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="fs in FOOTBALL_SCENES"
                    :key="fs.value"
                    :value="fs.value"
                  >
                    {{ fs.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-1.5">
              <Label>ชุดแข่ง (Kit)</Label>
              <Select v-model="form.kitChoice">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="k in LIVERPOOL_KITS"
                    :key="k.value"
                    :value="k.value"
                  >
                    {{ k.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <p
                v-if="form.playerProfile === 'iraola'"
                class="text-[11px] text-muted-foreground"
              >
                เลือกหัวหน้าโค้ช — ระบบจะใช้ชุดโค้ชให้อัตโนมัติ
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1.5">
              <Label>นักเตะ (ตัวละครหลัก)</Label>
              <Select v-model="form.playerProfile">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="p in LIVERPOOL_PLAYERS"
                    :key="p.value"
                    :value="p.value"
                  >
                    {{ p.name }} — {{ p.role }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-1.5">
              <Label>ท่าฉลอง (Celebration)</Label>
              <Select v-model="form.playerCelebration">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="c in PLAYER_CELEBRATIONS"
                    :key="c.value"
                    :value="c.value"
                  >
                    {{ c.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 rounded-md border p-2">
            <div>
              <Label class="text-xs font-medium">ใส่ชื่อนักเตะจริงใน Prompt</Label>
              <p class="text-[11px] text-muted-foreground">
                เสี่ยงโดน Gemini บล็อก (บุคคลสาธารณะ)
              </p>
            </div>
            <Switch v-model="form.includeRealName" />
          </div>

          <div
            v-if="form.includeRealName"
            class="rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-2 text-[11px] text-amber-700 dark:text-amber-300"
          >
            เปิดใส่ชื่อจริงอยู่ — Gemini มีโอกาสปฏิเสธสูงมาก แนะนำปิดไว้
          </div>
        </div>

        <div v-if="form.storyGenre === 'product'" class="space-y-3">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="space-y-1">
              <Label for="storyProductName" class="text-xs">ชื่อสินค้า</Label>
              <Input
                id="storyProductName"
                v-model="form.productName"
                placeholder="เช่น เซรั่มวิตามินซี"
              />
            </div>
            <div class="space-y-1">
              <Label for="storyProductHighlights" class="text-xs">จุดเด่นที่ต้องการเน้น</Label>
              <Input
                id="storyProductHighlights"
                v-model="form.productHighlights"
                placeholder="เช่น โลโก้ชัด ขวดสีส้มใส"
              />
            </div>
          </div>

          <!-- Product Image Upload -->
          <div
            class="border border-dashed rounded-md p-3 text-center cursor-pointer transition-colors"
            :class="isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/60'"
            @click="productFileInputRef?.click()"
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="onProductDrop"
          >
            <input
              ref="productFileInputRef"
              type="file"
              accept="image/*"
              multiple
              class="hidden"
              @change="onProductFileChange"
            />
            <Upload class="size-4 mx-auto mb-1 text-muted-foreground" />
            <p class="text-xs font-medium">คลิกหรือลากรูปสินค้ามาวางที่นี่</p>
          </div>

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
                @click="removeImage(form.productImages, img.id)"
              >
                <X class="size-3" />
              </button>
            </div>
          </div>
        </div>

      </CardContent>
    </Card>

    <!-- Story Mode: Story Outline -->
    <Card v-if="form.contentPreset === 'story'">
      <CardHeader class="pb-3">
        <CardTitle class="flex items-center gap-2 text-base">
          <BookOpen class="size-4 text-primary" />
          เนื้อเรื่อง (Story Outline)
        </CardTitle>
        <CardDescription>
          เขียนเรื่องย่อ เว้นบรรทัดเพื่อแบ่งเป็นตอน (1 ย่อหน้า = 1 ตอน)
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <!-- Story Overview -->
        <div class="space-y-1.5">
          <Label for="storyPremise">เรื่องย่อ (Synopsis)</Label>
          <Textarea
            id="storyPremise"
            v-model="form.storyPremise"
            rows="3"
            placeholder="เว้นบรรทัดเพื่อแบ่งเป็นตอน — 1 ย่อหน้า = 1 ตอน"
          />
          <p class="text-[11px] text-muted-foreground">
            เว้นบรรทัด (1 ย่อหน้า) เพื่อแบ่งเป็น 1 ตอน
          </p>
        </div>

        <div class="space-y-1.5">
          <Label for="storyCharacter">ตัวละคร / ฉากหลัก (คงเดิมทุกตอน)</Label>
          <Textarea
            id="storyCharacter"
            v-model="form.storyCharacter"
            rows="2"
            placeholder="เช่น เด็กสาวผมสีเงิน ใส่ชุดนักเรียนสีน้ำเงิน ฉากเมืองแฟนตาซีตอนเย็น..."
          />
        </div>

      </CardContent>
    </Card>

    <!-- Story Mode: Style & Settings -->
    <Card v-if="form.contentPreset === 'story'">
      <CardHeader class="pb-3">
        <CardTitle class="flex items-center gap-2 text-base">
          <SlidersHorizontal class="size-4 text-primary" />
          สไตล์ & การตั้งค่า (Style & Settings)
        </CardTitle>
        <CardDescription>
          สไตล์ภาพ โทนเสียงพากย์ และจำนวนตอน
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-4">
        <!-- Shared Style -->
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
            <Label>โทนเสียงผู้พากย์</Label>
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
        </div>

        <!-- Anime toggle for story style -->
        <div class="rounded-md border p-3 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <Sparkles class="size-4 text-primary" />
              <div>
                <Label class="text-xs font-medium">โหมดอนิเมะ (Anime)</Label>
                <p class="text-[11px] text-muted-foreground">
                  ใช้สไตล์อนิเมะแทนสไตล์ภาพจริงทุกตอน
                </p>
              </div>
            </div>
            <Switch v-model="form.animeEnabled" />
          </div>

          <div v-if="form.animeEnabled" class="space-y-1">
            <Label class="text-xs">สไตล์อนิเมะ</Label>
            <Select v-model="form.animeStyle">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="a in ANIME_STYLES"
                  :key="a.value"
                  :value="a.value"
                >
                  {{ a.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <!-- Episode Count -->
        <div class="space-y-1.5">
          <Label>จำนวนตอน</Label>
          <Select v-model="form.storyEpisodeCount">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="c in STORY_EPISODE_COUNTS"
                :key="c.value"
                :value="c.value"
              >
                {{ c.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

      </CardContent>
    </Card>

    <!-- Story Mode: Episodes -->
    <Card v-if="form.contentPreset === 'story'">
      <CardHeader class="pb-3">
        <CardTitle class="flex items-center gap-2 text-base">
          <Layers class="size-4 text-primary" />
          เนื้อหาแต่ละตอน (Episodes)
        </CardTitle>
        <CardDescription>
          กรอกบทพากย์ต่อเนื่องของแต่ละตอน (ฉากมาจากเรื่องย่ออัตโนมัติ)
        </CardDescription>
      </CardHeader>
      <CardContent class="space-y-2">
        <div
          v-for="(ep, idx) in form.storyEpisodes"
          :key="idx"
          class="rounded-md border p-3 space-y-2"
        >
          <div class="flex items-center gap-2">
            <span
              class="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-semibold"
            >
              {{ idx + 1 }}
            </span>
            <span class="text-xs font-medium">ตอนที่ {{ idx + 1 }}</span>
            <span class="text-[11px] text-muted-foreground ml-auto">≈ 10 วินาที</span>
          </div>

          <div class="space-y-1">
            <Label class="text-xs">ฉาก (Scene) — จากเรื่องย่อ</Label>
            <p class="rounded-md border bg-muted/40 p-2 text-xs text-muted-foreground">
              {{ storySegments[idx] || '—' }}
            </p>
          </div>

          <div class="space-y-1">
            <Label class="text-xs">บทพากย์ (Narration)</Label>
            <Textarea
              v-model="ep.narration"
              rows="2"
              placeholder="เช่น ทุกอย่างเริ่มต้นจากหนังสือเล่มหนึ่ง..."
            />
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="sticky bottom-0 z-10 -mx-1 rounded-xl border bg-card/95 p-2 shadow-sm backdrop-blur lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
      <Button
        type="button"
        size="lg"
        class="min-h-11 w-full gap-2 rounded-lg font-semibold"
        @click="emit('generate')"
      >
        <Sparkles class="size-4" />
        สร้าง Prompt
      </Button>
    </div>
  </div>
</template>
