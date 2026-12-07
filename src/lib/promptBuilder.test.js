import { describe, it, expect } from 'vitest'
import {
  buildPromptSections,
  assemblePrompt,
  applyQuickRefinement,
} from './promptBuilder'

function createSampleState(overrides = {}) {
  return {
    mode: 'video',
    subject: 'กระดาษทิชชู่ Comfort Soft วางบนโต๊ะไม้',
    style: 'commercial-ugc',
    aspectRatio: '9:16',
    isProductMode: true,
    productImages: [{ id: '1', name: 'tissue.jpg', url: 'data:image/png;base64,abc' }],
    productName: 'Comfort Soft (21 ห่อ)',
    productHighlights: 'ไร้ฝุ่น ไม่เป็นขุย ความหนา 5 ชั้น',
    cameraMovement: 'slow-push',
    enableVoiceover: true,
    voicePersona: 'male-energetic',
    voiceScript: 'กระดาษทิชชู่ Comfort Soft รีบกดในตะกร้า',
    ...overrides,
  }
}

describe('promptBuilder', () => {
  it('enforces 9:16 vertical portrait orientation at the start of the prompt', () => {
    const sections = buildPromptSections(createSampleState())
    const output = assemblePrompt(sections)

    expect(sections[0].id).toBe('format')
    expect(output).toContain('vertical 9:16 portrait orientation')
    expect(output).toContain('not landscape')
  })

  it('includes product reference lock when product mode and images are provided', () => {
    const sections = buildPromptSections(createSampleState())
    const output = assemblePrompt(sections)

    expect(output).toContain('Comfort Soft (21 ห่อ)')
    expect(output).toContain('1 attached product image(s)')
    expect(output).toContain('preserve exact packaging shape, colors, logo')
  })

  it('keeps voiceover as audio-only and guards against floating cart icons', () => {
    const sections = buildPromptSections(createSampleState())
    const output = assemblePrompt(sections)

    expect(output).toContain('Spoken audio track only')
    expect(output).toContain('no floating shopping cart icons')
    expect(output).toContain('no UI overlays')
  })

  it('omits video motion and voiceover when in image mode', () => {
    const sections = buildPromptSections(createSampleState({ mode: 'image' }))
    const ids = sections.map((s) => s.id)

    expect(ids).not.toContain('motion')
    expect(ids).not.toContain('voiceover')
  })

  it('applies quick refinements to matching sections', () => {
    const sections = buildPromptSections(createSampleState())
    const boosted = applyQuickRefinement(sections, 'boost-product')
    const productSec = boosted.find((s) => s.id === 'product')

    expect(productSec.content).toContain('razor-sharp label readability')
  })
})
