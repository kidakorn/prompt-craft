import {
  VISUAL_STYLES,
  ASPECT_RATIOS,
  VIDEO_CAMERA_MOVEMENTS,
  VOICEOVER_PERSONAS,
} from '@/data/promptOptions'

// Helper to look up prompt text by value
function findPromptText(list, value) {
  const found = list.find((item) => item.value === value)
  return found ? found.prompt || found.label : ''
}

/**
 * Build detailed, editable prompt sections from the form state.
 * Places framing/orientation and subject early so AI models respect 9:16 and product scope.
 */
export function buildPromptSections(state) {
  const sections = []

  // 1. Format & Orientation (placed first so video/image generators respect 9:16)
  const ratioText = findPromptText(ASPECT_RATIOS, state.aspectRatio) || `aspect ratio ${state.aspectRatio}`
  const mediaLabel = state.mode === 'video' ? 'High-quality commercial video' : 'High-resolution photograph'
  sections.push({
    id: 'format',
    label: 'รูปแบบและสัดส่วนภาพ (Format & Ratio)',
    content: `${mediaLabel} in ${ratioText}`,
    enabled: true,
  })

  // 2. Main Subject & Scene
  sections.push({
    id: 'subject',
    label: 'หัวข้อหลัก (Subject & Scene)',
    content: state.subject.trim() || 'A clean, engaging visual scene with a clear hero subject',
    enabled: true,
  })

  // 3. Product Showcase / Affiliate Reference
  if (state.isProductMode) {
    const parts = []
    parts.push(
      state.productName.trim()
        ? `Hero product focus: "${state.productName.trim()}" placed prominently in the foreground`
        : 'Hero product focus placed prominently in the foreground'
    )

    if (state.productImages.length > 0) {
      parts.push(
        `strictly reference the ${state.productImages.length} attached product image(s) as the exact source: preserve exact packaging shape, colors, logo, and label typography without altering or distorting the product`
      )
    }

    if (state.productHighlights.trim()) {
      parts.push(`visually highlight key product details: ${state.productHighlights.trim()}`)
    }

    sections.push({
      id: 'product',
      label: 'สินค้าปักตะกร้า (Product Reference)',
      content: parts.join(', '),
      enabled: true,
    })
  }

  // 4. Visual Style, Lighting & Camera
  const styleText = findPromptText(VISUAL_STYLES, state.style)
  if (styleText) {
    sections.push({
      id: 'style',
      label: 'สไตล์ภาพและแสง (Style & Lighting)',
      content: styleText,
      enabled: true,
    })
  }

  // 5. Video Motion & Spoken Voiceover (Video Mode Only)
  if (state.mode === 'video') {
    const moveText = findPromptText(VIDEO_CAMERA_MOVEMENTS, state.cameraMovement)
    if (moveText) {
      sections.push({
        id: 'motion',
        label: 'การเคลื่อนกล้อง (Camera Motion)',
        content: moveText,
        enabled: true,
      })
    }

    if (state.enableVoiceover && state.voiceScript.trim()) {
      const persona = findPromptText(VOICEOVER_PERSONAS, state.voicePersona)
      sections.push({
        id: 'voiceover',
        label: 'เสียงพากย์ (Voiceover Audio Only)',
        content: `Spoken audio track only (${persona}): "${state.voiceScript.trim()}" — keep visuals clean without rendering on-screen text or call-to-action icons`,
        enabled: true,
      })
    }
  }

  // 6. Clean Output Guardrails (prevents floating cart icons, watermarks, UI overlays)
  sections.push({
    id: 'guardrails',
    label: 'คุมคุณภาพภาพ (Quality Guardrails)',
    content: 'Clean uncluttered frame, no floating shopping cart icons, no UI overlays, no watermarks, no distorted text, no blurry artifacts',
    enabled: true,
  })

  return sections
}

/**
 * Join all enabled sections into one copy-ready prompt string.
 */
export function assemblePrompt(sections) {
  return sections
    .filter((sec) => sec.enabled && sec.content.trim())
    .map((sec) => sec.content.trim())
    .join('. ')
}

/**
 * Apply quick adjustments to sections when output does not match user scope.
 */
export function applyQuickRefinement(sections, actionId, customNote = '') {
  return sections.map((sec) => {
    if (actionId === 'tighten') {
      const shortened = sec.content
        .replace(/ultra-realistic|high-detail|dramatic|authentic|high-converting/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim()
      return { ...sec, content: shortened }
    }

    if (actionId === 'boost-product' && sec.id === 'product') {
      return {
        ...sec,
        content: `${sec.content}, centered hero product placement, razor-sharp label readability, zero occlusion`,
      }
    }

    if (actionId === 'boost-realism' && sec.id === 'style') {
      return {
        ...sec,
        content: `${sec.content}, shot on 50mm prime lens, natural film grain, true-to-life textures`,
      }
    }

    if (actionId === 'custom' && customNote.trim() && sec.id === 'guardrails') {
      return {
        ...sec,
        content: `${customNote.trim()}, ${sec.content}`,
      }
    }

    return sec
  })
}
