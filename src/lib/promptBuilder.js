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
} from '@/data/promptOptions'

// Helper to look up prompt text by value
function findPromptText(list, value) {
  const found = list.find((item) => item.value === value)
  return found ? found.prompt || found.label : ''
}

/**
 * Build the anonymized cartoon-player mascot section from a player profile.
 * Real player name is only injected when the user opts in.
 */
function buildMascotSection(state) {
  const player = LIVERPOOL_PLAYERS.find((p) => p.value === state.playerProfile)
  const isReel = state.contentPreset === 'football-reel'
  const selectedCelebration = isReel ? state.reelCelebration : state.playerCelebration
  const celebration = findPromptText(PLAYER_CELEBRATIONS, selectedCelebration)
    || (isReel ? '' : 'performing an energetic celebration')
  const celebrationPart = celebration ? `, ${celebration}` : ''
  const role = player?.role || 'football player'
  const traits = player?.traits || 'skillful, energetic playing style'
  const personality = player?.personality || 'passionate, hardworking character'
  const look = player?.look || 'athletic cartoon proportions'
  const kitWear = player?.number
    ? `wearing the team\u2019s number ${player.number} match kit`
    : `dressed in the club\u2019s 2026-27 coaching staff touchline outfit as the team\u2019s head coach`
  const namePart = state.includeRealName && player?.name
    ? `, loosely inspired by ${player.name}`
    : ''
  return {
    id: 'mascot',
    label: 'มาสคอตนักเตะ (Cartoon Player)',
    content: `An original cartoon football character who embodies this personality: ${personality}; role as a ${role} known for ${traits}; appearance: ${look}; ${kitWear}${celebrationPart}; stylized cartoon mascot design, exaggerated expressive facial features that reflect the character\u2019s personality, clean bold linework${namePart}; fictional original character, not a real person`,
    enabled: true,
  }
}

// Standard sponsor-free guard so the model does not add old sponsors or
// previous-season kit branding to the generated kit.
const KIT_SPONSOR_GUARD =
  'plain sponsor-free kit, no sponsor text or logo on the chest or sleeves, no old kit design, no brand marks other than adidas'

// Choose the coach outfit when the selected character is the head coach.
function resolveKitValue(state) {
  const player = LIVERPOOL_PLAYERS.find((p) => p.value === state.playerProfile)
  const isCoach = player && !player.number
  const usesCharacter = state.mascotEnabled || state.contentPreset === 'story'
  if (isCoach && usesCharacter) return 'coach'
  return state.kitChoice
}

// Build the kit section text with the sponsor-free guard appended.
function buildKitContent(state) {
  const kitText = findPromptText(LIVERPOOL_KITS, resolveKitValue(state))
  if (!kitText) return ''
  return `${kitText}; ${KIT_SPONSOR_GUARD}`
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

  // 2. Main Subject & Scene (fallback per content preset)
  const defaultSubject =
    state.contentPreset === 'football-reel'
      ? 'An energetic original anime football scene with a determined young player in a generic red-and-white kit'
      : 'A clean, engaging visual scene with a clear hero subject'
  sections.push({
    id: 'subject',
    label: 'หัวข้อหลัก (Subject & Scene)',
    content: state.subject.trim() || defaultSubject,
    enabled: true,
  })

  // 3. Person Reference Restyle (restyle real photos into an original character)
  const referenceImages = state.referenceImages || []
  if (referenceImages.length > 0) {
    sections.push({
      id: 'reference',
      label: 'รูปอ้างอิงบุคคล (Reference Restyle)',
      content: `Use the ${referenceImages.length} attached reference photo(s) only as a guide for pose, body proportion and composition; fully restyle the person into an original anime character; do not reproduce the real facial identity, skin texture or recognizable likeness`,
      enabled: true,
    })
  }

  // 4. Product Showcase / Affiliate Reference
  if (state.isProductMode) {
    const parts = []
    parts.push(
      state.productName.trim()
        ? `Hero product focus: "${state.productName.trim()}" placed prominently in the foreground`
        : 'Hero product focus placed prominently in the foreground'
    )

    const productImages = state.productImages || []
    if (productImages.length > 0) {
      parts.push(
        `strictly reference the ${productImages.length} attached product image(s) as the exact source: preserve exact packaging shape, colors, logo, and label typography without altering or distorting the product`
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

  // 5. Football Reel Context (Liverpool-style crest, no real athlete)
  if (state.contentPreset === 'football-reel') {
    const sceneText = findPromptText(FOOTBALL_SCENES, state.footballScene)
    const nameGuard = 'no printed player name'
    sections.push({
      id: 'football-context',
      label: 'บรรยากาศฟุตบอล (Football Scene)',
      content: `${sceneText || 'generic football stadium atmosphere'}, red-and-gold club crest closely resembling Liverpool FC\u2019s liver bird emblem, ${nameGuard}, no sponsor text or logo, no old kit design, no identifiable real athlete`,
      enabled: true,
    })
  }

  // 5.25 Liverpool Kit (home / away / third / goalkeeper / coach, close to real 2026-27)
  if (state.contentPreset === 'football-reel') {
    const kitText = buildKitContent(state)
    if (kitText) {
      sections.push({
        id: 'kit',
        label: 'ชุดแข่ง (Kit)',
        content: kitText,
        enabled: true,
      })
    }
  }

  // 5.5 Cartoon Player Mascot (anonymized profile; real name only when opted-in)
  if (state.mascotEnabled) {
    const mascot = buildMascotSection(state)
    if (mascot) sections.push(mascot)
  }

  // 6. Anime Style (replaces photorealistic style when enabled)
  if (state.animeEnabled) {
    const animeText = findPromptText(ANIME_STYLES, state.animeStyle)
    sections.push({
      id: 'anime-style',
      label: 'สไตล์อนิเมะ (Anime Style)',
      content: `${animeText || 'high-detail modern anime style'}, consistent anime character design across frames, clean cel shading, no photorealistic skin texture`,
      enabled: true,
    })
  }

  // 7. Original Character Description (skipped in mascot mode, which has its own section)
  if (state.animeEnabled && !state.mascotEnabled) {
    const characterDesc = (state.characterDesc || '').trim()
    sections.push({
      id: 'character',
      label: 'ตัวละคร (Character)',
      content: characterDesc
        ? `Original anime character: ${characterDesc}; original fictional character, not based on any real person or athlete`
        : 'Original fictional anime character, not based on any real person or athlete',
      enabled: true,
    })
  }

  // 8. Visual Style, Lighting & Camera (skipped in anime mode to avoid style conflicts)
  if (!state.animeEnabled) {
    const styleText = findPromptText(VISUAL_STYLES, state.style)
    if (styleText) {
      sections.push({
        id: 'style',
        label: 'สไตล์ภาพและแสง (Style & Lighting)',
        content: styleText,
        enabled: true,
      })
    }
  }

  // 5. Spoken Voiceover (Video Mode Only) — the narration is the primary element,
  // so it is placed before camera motion and phrased to drive the visuals.
  if (state.mode === 'video') {
    if (state.enableVoiceover && state.voiceScript.trim()) {
      const persona = findPromptText(VOICEOVER_PERSONAS, state.voicePersona)
      sections.push({
        id: 'voiceover',
        label: 'เสียงพากย์หลัก (Voiceover — Primary Focus)',
        content: `Primary narration focus — spoken voiceover (${persona}): "${state.voiceScript.trim()}" — build and synchronize the video visuals to follow this narration beat-by-beat, keep the voiceover clear and prominent, do not render the narration as on-screen text or call-to-action icons`,
        enabled: true,
      })
    }

    const moveText = findPromptText(VIDEO_CAMERA_MOVEMENTS, state.cameraMovement)
    if (moveText) {
      sections.push({
        id: 'motion',
        label: 'การเคลื่อนกล้อง (Camera Motion)',
        content: moveText,
        enabled: true,
      })
    }
  }

  // 6. Likeness & IP Safety Guardrails (football reel allows a Liverpool-style crest)
  const safetyContent =
    state.contentPreset === 'football-reel'
      ? 'Fictional original characters only, no real public figure likeness, no celebrity or athlete resemblance'
      : 'Fictional original characters only, no real public figure likeness, no celebrity or athlete resemblance, no trademarked logos or team badges'
  sections.push({
    id: 'safety',
    label: 'ความปลอดภัยตัวตน (Likeness & IP)',
    content: safetyContent,
    enabled: true,
  })

  // 7. Clean Output Guardrails (prevents floating cart icons, watermarks, UI overlays)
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
 * Split a paragraph into sentences using common end punctuation, newlines and
 * Thai full-stop equivalents. Falls back to the whole text when it has no
 * sentence punctuation.
 */
function splitIntoSentences(text) {
  const trimmed = (text || '').trim()
  if (!trimmed) return []
  const parts = trimmed
    .split(/(?<=[.!?…。！？])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
  return parts.length ? parts : [trimmed]
}

// Distribute `items` into `count` consecutive buckets as evenly as possible,
// preserving order so nothing is dropped or repeated.
function distributeEvenly(items, count) {
  const base = Math.floor(items.length / count)
  const extra = items.length % count
  let cursor = 0
  return Array.from({ length: count }, (_, i) => {
    const size = base + (i < extra ? 1 : 0)
    const bucket = items.slice(cursor, cursor + size)
    cursor += size
    return bucket
  })
}

/**
 * Split a synopsis into per-episode scene segments without repeating a scene.
 * Blank-line paragraphs map to episodes; when there are fewer paragraphs than
 * episodes the text is split into sentences and spread out, and any remaining
 * episode receives a distinct fallback beat.
 */
export function splitStorySegments(synopsis, count) {
  const fallback = (i) => `a key story beat for episode ${i + 1}`

  const paragraphs = (synopsis || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  if (paragraphs.length === 0) {
    return Array.from({ length: count }, (_, i) => fallback(i))
  }

  // Enough paragraphs: group them evenly so none is dropped or repeated.
  if (paragraphs.length >= count) {
    return distributeEvenly(paragraphs, count).map((parts) => parts.join(' '))
  }

  // Fewer paragraphs than episodes: break into sentences and spread them out.
  const sentences = paragraphs.flatMap((p) => splitIntoSentences(p))
  if (sentences.length >= count) {
    return distributeEvenly(sentences, count).map((parts) => parts.join(' '))
  }

  // Not enough sentences: give each episode its own text or a distinct beat.
  return Array.from({ length: count }, (_, i) =>
    i < sentences.length ? sentences[i] : fallback(i)
  )
}

/**
 * Build a connected multi-episode story: one prompt per episode sharing the same
 * format, style and character continuity, with a narration that carries over
 * from the previous episode. Returns [{ number, sections, prompt }].
 */
export function buildStoryPrompts(state) {
  const episodes = state.storyEpisodes || []
  const count = episodes.length || state.storyEpisodeCount || 3

  const character = (state.storyCharacter || '').trim()
  const segments = splitStorySegments(state.storyPremise, count)

  // Shared style: anime style replaces the photorealistic style when enabled
  let styleSection = null
  if (state.animeEnabled) {
    const animeText = findPromptText(ANIME_STYLES, state.animeStyle)
    styleSection = {
      id: 'style',
      label: 'สไตล์ (Style)',
      content: `${animeText || 'high-detail modern anime style'}, consistent character design across every episode, clean cel shading, no photorealistic skin texture`,
      enabled: true,
    }
  } else {
    const styleText = findPromptText(VISUAL_STYLES, state.style)
    if (styleText) {
      styleSection = {
        id: 'style',
        label: 'สไตล์ (Style)',
        content: styleText,
        enabled: true,
      }
    }
  }

  const persona =
    findPromptText(VOICEOVER_PERSONAS, state.voicePersona) ||
    'friendly, upbeat young Thai female voiceover, warm conversational tone'

  const results = []

  for (let i = 0; i < count; i += 1) {
    const ep = episodes[i] || { narration: '' }
    const number = i + 1
    const sections = []

    sections.push({
      id: 'format',
      label: 'รูปแบบและสัดส่วนภาพ (Format & Ratio)',
      content:
        'High-quality commercial video in vertical 9:16 portrait orientation (tall 9:16 mobile frame, 1080x1920, strictly vertical framing, not landscape)',
      enabled: true,
    })

    sections.push({
      id: 'story-context',
      label: 'ตอนที่ (Episode)',
      content: `Episode ${number} of ${count} of a continuous vertical story video (single ~10-second clip)`,
      enabled: true,
    })

    sections.push({
      id: 'subject',
      label: 'ฉากของตอน (Scene)',
      content: segments[i] || `a key story beat for episode ${number}`,
      enabled: true,
    })

    if (character) {
      sections.push({
        id: 'character',
        label: 'ตัวละคร/ฉากหลัก (Character)',
        content: character,
        enabled: true,
      })
    }

    sections.push({
      id: 'continuity',
      label: 'ความต่อเนื่อง (Continuity)',
      content:
        number === 1
          ? 'establish the main character and setting clearly, with consistent character design, outfit, hairstyle, setting and color palette'
          : 'keep the character design, outfit, hairstyle, setting and color palette consistent with the shared character description and art style',
      enabled: true,
    })

    // Genre-specific context: football (Liverpool) or product (ปักตะกร้า)
    if (state.storyGenre === 'product') {
      const parts = []
      parts.push(
        state.productName.trim()
          ? `Hero product focus: "${state.productName.trim()}" placed prominently in the foreground`
          : 'Hero product focus placed prominently in the foreground'
      )
      const productImages = state.productImages || []
      if (productImages.length > 0) {
        parts.push(
          `strictly reference the ${productImages.length} attached product image(s) as the exact source: preserve exact packaging shape, colors, logo, and label typography without altering or distorting the product`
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
    } else {
      const footballText = findPromptText(FOOTBALL_SCENES, state.footballScene)
      sections.push({
        id: 'football-context',
        label: 'บรรยากาศฟุตบอล (Football Scene)',
        content: `${footballText || 'generic football stadium atmosphere'}, red-and-gold club crest closely resembling Liverpool FC\u2019s liver bird emblem, no printed player name, no sponsor text or logo, no old kit design, no identifiable real athlete`,
        enabled: true,
      })
      const kitText = buildKitContent(state)
      if (kitText) {
        sections.push({
          id: 'kit',
          label: 'ชุดแข่ง (Kit)',
          content: kitText,
          enabled: true,
        })
      }
      const mascot = buildMascotSection(state)
      if (mascot) sections.push(mascot)
    }

    if (styleSection) sections.push(styleSection)

    const narration = (ep.narration || '').trim()
    if (narration) {
      sections.push({
        id: 'voiceover',
        label: 'เสียงพากย์ (Voiceover)',
        content: `spoken voiceover (${persona}): "${narration}" — part of one continuous story narration, build and synchronize the video visuals to follow this narration beat-by-beat, keep the voiceover clear and prominent, do not render the narration as on-screen text`,
        enabled: true,
      })
    }

    sections.push({
      id: 'safety',
      label: 'ความปลอดภัยตัวตน (Likeness & IP)',
      content:
        'Fictional original characters only, no real public figure likeness, no celebrity or athlete resemblance, no trademarked logos or team badges',
      enabled: true,
    })

    sections.push({
      id: 'guardrails',
      label: 'คุมคุณภาพภาพ (Quality Guardrails)',
      content:
        'Clean uncluttered frame, no floating shopping cart icons, no UI overlays, no watermarks, no distorted text, no blurry artifacts',
      enabled: true,
    })

    results.push({
      number,
      sections,
      prompt: assemblePrompt(sections),
    })
  }

  return results
}

/**
 * Join all episode prompts into one copy-ready block with separators.
 */
export function assembleStoryPrompts(episodes) {
  return episodes
    .map((ep) => `--- EPISODE ${ep.number} ---\n${ep.prompt}`)
    .join('\n\n')
}

/**
 * Apply quick adjustments to sections when output does not match user scope.
 */
export function applyQuickRefinement(sections, actionId, customNote = '') {
  if (actionId === 'anime-ify') {
    const next = sections.map((sec) => {
      if (sec.id === 'style') {
        return {
          ...sec,
          content: 'high-detail modern anime illustration style, expressive clean linework, vibrant cel shading, atmospheric lighting',
        }
      }
      return sec
    })
    if (!next.some((s) => s.id === 'anime-style')) {
      next.splice(-1, 0, {
        id: 'anime-style',
        label: 'สไตล์อนิเมะ (Anime Style)',
        content: 'consistent anime character design across frames, clean cel shading, no photorealistic skin texture',
        enabled: true,
      })
    }
    return next
  }

  if (actionId === 'safe-likeness') {
    const next = sections.map((sec) => {
      if (sec.id === 'safety') {
        return {
          ...sec,
          content: 'Fictional original characters only, no real public figure likeness, no celebrity or athlete resemblance, no trademarked logos or team badges',
        }
      }
      return sec
    })
    if (!next.some((s) => s.id === 'safety')) {
      next.splice(-1, 0, {
        id: 'safety',
        label: 'ความปลอดภัยตัวตน (Likeness & IP)',
        content: 'Fictional original characters only, no real public figure likeness, no celebrity or athlete resemblance, no trademarked logos or team badges',
        enabled: true,
      })
    }
    return next
  }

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
