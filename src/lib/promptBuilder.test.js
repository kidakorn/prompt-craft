import { describe, it, expect } from 'vitest'
import {
  buildPromptSections,
  assemblePrompt,
  applyQuickRefinement,
} from './promptBuilder'

function createSampleState(overrides = {}) {
  return {
    mode: 'video',
    contentPreset: 'product',
    subject: 'กระดาษทิชชู่ Comfort Soft วางบนโต๊ะไม้',
    style: 'commercial-ugc',
    aspectRatio: '9:16',
    isProductMode: true,
    productImages: [{ id: '1', name: 'tissue.jpg', url: 'data:image/png;base64,abc' }],
    productName: 'Comfort Soft (21 ห่อ)',
    productHighlights: 'ไร้ฝุ่น ไม่เป็นขุย ความหนา 5 ชั้น',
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

    expect(output).toContain('Primary narration focus')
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

  it('builds a football reel prompt with generic kit and no real-athlete likeness', () => {
    const state = createSampleState({
      contentPreset: 'football-reel',
      subject: '',
      isProductMode: false,
      animeEnabled: true,
    })
    const sections = buildPromptSections(state)
    const ids = sections.map((s) => s.id)
    const output = assemblePrompt(sections)

    expect(ids).not.toContain('product')
    expect(ids).toContain('football-context')
    expect(ids).toContain('anime-style')
    expect(ids).toContain('safety')
    expect(output).toContain('liver bird emblem')
    expect(output).toContain('no identifiable real athlete')
    expect(output).toContain('no real public figure likeness')
  })

  it('adds character + anime style sections and skips photorealistic style in anime mode', () => {
    const sections = buildPromptSections(
      createSampleState({ isProductMode: false, animeEnabled: true, characterDesc: 'ผมแดง ชุดแดงขาว' })
    )
    const ids = sections.map((s) => s.id)

    expect(ids).toContain('anime-style')
    expect(ids).toContain('character')
    expect(ids).not.toContain('style')

    const character = sections.find((s) => s.id === 'character')
    expect(character.content).toContain('ผมแดง ชุดแดงขาว')
    expect(character.content).toContain('not based on any real person')
  })

  it('restyles attached reference photos and hides the real identity', () => {
    const sections = buildPromptSections(
      createSampleState({
        isProductMode: false,
        animeEnabled: true,
        referenceImages: [{ id: 'r1', name: 'person.jpg', url: 'data:image/png;base64,xyz' }],
      })
    )
    const reference = sections.find((s) => s.id === 'reference')

    expect(reference).toBeTruthy()
    expect(reference.content).toContain('1 attached reference photo(s)')
    expect(reference.content).toContain('do not reproduce the real facial identity')
  })

  it('always emits a likeness/IP safety guardrail', () => {
    const sections = buildPromptSections(createSampleState())
    const safety = sections.find((s) => s.id === 'safety')

    expect(safety).toBeTruthy()
    expect(safety.content).toContain('no real public figure likeness')
  })

  it('anime-ify quick refinement injects an anime-style section', () => {
    const sections = buildPromptSections(createSampleState())
    const refined = applyQuickRefinement(sections, 'anime-ify')

    expect(refined.some((s) => s.id === 'anime-style')).toBe(true)
  })

  it('safe-likeness quick refinement ensures a safety section', () => {
    const sections = buildPromptSections(createSampleState())
    const refined = applyQuickRefinement(sections, 'safe-likeness')

    expect(refined.some((s) => s.id === 'safety')).toBe(true)
  })

  it('builds an anonymized cartoon player mascot with shirt number but no real name by default', () => {
    const state = createSampleState({
      contentPreset: 'football-reel',
      isProductMode: false,
      mascotEnabled: true,
      playerProfile: 'szoboszlai',
    })
    const sections = buildPromptSections(state)
    const ids = sections.map((s) => s.id)
    const output = assemblePrompt(sections)
    const mascot = sections.find((s) => s.id === 'mascot')

    expect(ids).toContain('mascot')
    expect(mascot.content).toContain('box-to-box midfielder')
    expect(mascot.content).toContain('number 8 match kit')
    expect(mascot.content).toContain('confident, powerful box-to-box engine')
    expect(mascot.content).toContain('fictional original character, not a real person')
    expect(output).not.toContain('Dominik Szoboszlai')
  })

  it('includes the real player name only when opted in', () => {
    const sections = buildPromptSections(
      createSampleState({
        contentPreset: 'football-reel',
        isProductMode: false,
        mascotEnabled: true,
        playerProfile: 'szoboszlai',
        includeRealName: true,
      })
    )
    const mascot = sections.find((s) => s.id === 'mascot')

    expect(mascot.content).toContain('loosely inspired by Dominik Szoboszlai')
  })

  it('describes the head coach with club tracksuit and no shirt number', () => {
    const sections = buildPromptSections(
      createSampleState({
        contentPreset: 'football-reel',
        isProductMode: false,
        mascotEnabled: true,
        playerProfile: 'iraola',
      })
    )
    const mascot = sections.find((s) => s.id === 'mascot')

    expect(mascot.content).toContain('head coach')
    expect(mascot.content).toContain('tracksuit as the team')
    expect(mascot.content).not.toContain('number')
  })

  it('omits the generic character section in mascot mode', () => {
    const sections = buildPromptSections(
      createSampleState({
        contentPreset: 'football-reel',
        isProductMode: false,
        mascotEnabled: true,
        animeEnabled: true,
      })
    )
    const ids = sections.map((s) => s.id)

    expect(ids).toContain('mascot')
    expect(ids).not.toContain('character')
  })

  it('adds a Liverpool kit section for the football reel', () => {
    const sections = buildPromptSections(
      createSampleState({
        contentPreset: 'football-reel',
        isProductMode: false,
        kitChoice: 'home',
      })
    )
    const kit = sections.find((s) => s.id === 'kit')

    expect(kit).toBeTruthy()
    expect(kit.content).toContain('2026-27 Liverpool home kit')
    expect(kit.content).toContain('maroon-red')
  })
})
