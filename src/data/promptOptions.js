// Essential options with rich prompt engineering descriptors

export const VISUAL_STYLES = [
  {
    value: 'photorealistic',
    label: 'สมจริง (Photorealistic)',
    prompt: 'ultra-realistic commercial photography, natural skin and material textures, soft diffused key light, balanced shadows, 35mm lens, shallow depth of field, sharp focus',
  },
  {
    value: 'commercial-ugc',
    label: 'รีวิวปักตะกร้า (UGC / รีวิวสินค้า)',
    prompt: 'authentic high-converting creator UGC aesthetic, bright natural indoor daylight, crisp foreground product focus, lifelike colors, clean background bokeh, 35mm commercial lens',
  },
  {
    value: 'cinematic',
    label: 'ภาพยนตร์ (Cinematic)',
    prompt: 'cinematic film production look, dramatic directional lighting, rich filmic color grading, subtle atmospheric depth, anamorphic lens feel, crisp high dynamic range',
  },
  {
    value: 'minimal-studio',
    label: 'มินิมอลสตูดิโอ (Studio)',
    prompt: 'clean minimalist studio photography, softbox rim lighting, smooth neutral backdrop, crisp specular highlights, commercial luxury product finish',
  },
  {
    value: '3d-render',
    label: '3D Render',
    prompt: 'high-detail 3D octane render, soft global illumination, smooth subsurface scattering, clean stylized materials, studio lighting',
  },
  {
    value: 'anime',
    label: 'อนิเมะ (Anime)',
    prompt: 'high-detail modern anime illustration style, expressive clean linework, vibrant cel shading, atmospheric lighting',
  },
]

export const ASPECT_RATIOS = [
  {
    value: '9:16',
    label: '9:16 (TikTok / Reels)',
    prompt: 'vertical 9:16 portrait orientation (tall 9:16 mobile frame, 1080x1920, strictly vertical framing, not landscape)',
  },
  {
    value: '1:1',
    label: '1:1 (Square)',
    prompt: 'square 1:1 aspect ratio (1080x1080, centered balanced composition)',
  },
  {
    value: '4:5',
    label: '4:5 (Portrait)',
    prompt: 'vertical 4:5 portrait aspect ratio (1080x1350, tall social feed framing)',
  },
  {
    value: '16:9',
    label: '16:9 (YouTube / Wide)',
    prompt: 'widescreen 16:9 horizontal landscape aspect ratio (1920x1080)',
  },
]

export const VIDEO_CAMERA_MOVEMENTS = [
  {
    value: 'static-subtle',
    label: 'นิ่งนุ่มนวล (Subtle Handheld)',
    prompt: 'steady camera with subtle natural handheld micro-motion, stable subject framing, smooth motion with zero flicker or morphing',
  },
  {
    value: 'slow-push',
    label: 'ซูมเข้าช้าๆ (Slow Push-in)',
    prompt: 'smooth slow dolly push-in toward the hero subject, steady focus lock, fluid cinematic pacing with zero distortion',
  },
  {
    value: 'orbit',
    label: 'หมุนรอบสินค้า (Orbit)',
    prompt: 'smooth 30-degree orbital camera pan around the hero product, consistent lighting and geometry, zero morphing',
  },
  {
    value: 'tracking',
    label: 'ติดตามตัวแบบ (Tracking)',
    prompt: 'fluid tracking shot following natural subject movement, crisp focus, stable background',
  },
]

export const VOICEOVER_PERSONAS = [
  { value: 'female-friendly', label: 'ผู้หญิง — สดใส เป็นกันเอง', prompt: 'friendly, upbeat young Thai female voiceover, warm conversational tone' },
  { value: 'female-pro', label: 'ผู้หญิง — มืออาชีพ น่าเชื่อถือ', prompt: 'confident, clear professional female voiceover, trustworthy commercial tone' },
  { value: 'male-energetic', label: 'ผู้ชาย — กระฉับกระเฉง ชวนซื้อ', prompt: 'energetic, persuasive male voiceover, engaging fast-paced hook delivery' },
  { value: 'male-calm', label: 'ผู้ชาย — ทุ้มนุ่ม สุขุม', prompt: 'calm, deep warm male voiceover, smooth premium storytelling tone' },
]

export const QUICK_REFINEMENTS = [
  { id: 'tighten', label: 'กระชับขึ้น' },
  { id: 'boost-product', label: 'เน้นสินค้าให้เด่นขึ้น' },
  { id: 'boost-realism', label: 'เพิ่มความสมจริง' },
]
