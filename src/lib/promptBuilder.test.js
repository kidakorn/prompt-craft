import { describe, it, expect } from 'vitest'
import {
  buildPromptSections,
  assemblePrompt,
  applyQuickRefinement,
  buildStoryPrompts,
  assembleStoryPrompts,
  splitStorySegments,
} from './promptBuilder'

function createStoryState(overrides = {}) {
  return {
    contentPreset: 'story',
    mode: 'video',
    storyGenre: 'liverpool',
    style: 'cinematic',
    animeEnabled: false,
    animeStyle: 'anime-cinematic',
    voicePersona: 'female-friendly',
    storyPremise: 'she opens an ancient book.\n\nmagic light bursts out.\n\nshe steps into a new world.',
    storyCharacter: 'a silver-haired girl in a blue school uniform',
    storyEpisodeCount: 3,
    storyEpisodes: [
      { narration: 'It all began with one book.' },
      { narration: 'The light grew brighter.' },
      { narration: 'And a new world opened up.' },
    ],
    footballScene: 'anfield-night',
    kitChoice: 'home',
    playerProfile: 'szoboszlai',
    playerCelebration: 'knee-slide',
    includeRealName: false,
    productName: '',
    productHighlights: '',
    productImages: [],
    ...overrides,
  }
}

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
    expect(mascot.content).toContain('central / defensive midfielder')
    expect(mascot.content).toContain('number 8 match kit')
    expect(mascot.content).toContain('confident, powerful box-to-box engine')
    expect(mascot.content).toContain('fictional original character, not a real person')
    expect(output).not.toContain('Dominik Szoboszlai')
  })

  it('only adds a mascot celebration to a reel when selected', () => {
    const state = createSampleState({
      contentPreset: 'football-reel',
      mascotEnabled: true,
      reelCelebration: 'none',
    })

    const withoutCelebration = buildPromptSections(state).find(({ id }) => id === 'mascot')
    const withCelebration = buildPromptSections({
      ...state,
      reelCelebration: 'knee-slide',
    }).find(({ id }) => id === 'mascot')

    expect(withoutCelebration.content).not.toMatch(/knee.slide|energetic celebration/i)
    expect(withCelebration.content).toMatch(/knee.slide/i)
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

  it('describes the head coach with a touchline outfit and no shirt number', () => {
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
    expect(mascot.content).toContain('coaching staff touchline outfit as the team')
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
    expect(kit.content).toContain('claret-red')
  })

  it('appends a sponsor-free guard to the kit', () => {
    const sections = buildPromptSections(
      createSampleState({
        contentPreset: 'football-reel',
        isProductMode: false,
        kitChoice: 'home',
      })
    )
    const kit = sections.find((s) => s.id === 'kit')

    expect(kit.content).toContain('no sponsor text or logo')
    expect(kit.content).toContain('no old kit design')
  })

  it('describes the 2026-27 away kit with red shorts and white socks', () => {
    const sections = buildPromptSections(
      createSampleState({
        contentPreset: 'football-reel',
        isProductMode: false,
        kitChoice: 'away',
      })
    )
    const kit = sections.find((s) => s.id === 'kit')

    expect(kit.content).toContain('red shorts and white socks')
  })

  it('uses the coach touchline outfit as the kit when the head coach is selected', () => {
    const sections = buildPromptSections(
      createSampleState({
        contentPreset: 'football-reel',
        isProductMode: false,
        mascotEnabled: true,
        playerProfile: 'iraola',
        kitChoice: 'home',
      })
    )
    const kit = sections.find((s) => s.id === 'kit')

    expect(kit.content).toContain('head coach touchline outfit')
    expect(kit.content).not.toContain('2026-27 Liverpool home kit')
  })
})

describe('storyBuilder', () => {
  it('builds one prompt per episode and enforces vertical 9:16', () => {
    const episodes = buildStoryPrompts(createStoryState())

    expect(episodes).toHaveLength(3)
    episodes.forEach((ep, idx) => {
      expect(ep.number).toBe(idx + 1)
      expect(ep.prompt).toContain('vertical 9:16 portrait orientation')
      expect(ep.prompt).toContain(`Episode ${idx + 1} of 3`)
    })
  })

  it('keeps continuity self-contained without referencing a previous episode', () => {
    const episodes = buildStoryPrompts(createStoryState())

    expect(episodes[0].prompt).toContain('establish the main character and setting clearly')
    expect(episodes[1].prompt).toContain('keep the character design, outfit, hairstyle, setting and color palette consistent')
    episodes.forEach((ep) => {
      expect(ep.prompt).not.toContain('previous episode')
    })
  })

  it('includes the episode scene, shared character and persona narration', () => {
    const episodes = buildStoryPrompts(createStoryState())

    expect(episodes[1].prompt).toContain('magic light bursts out')
    expect(episodes[1].prompt).toContain('silver-haired girl in a blue school uniform')
    expect(episodes[1].prompt).toContain('The light grew brighter.')
    expect(episodes[1].prompt).toContain('friendly, upbeat young Thai female voiceover')
  })

  it('uses anime style across every episode when anime mode is enabled', () => {
    const episodes = buildStoryPrompts(
      createStoryState({ animeEnabled: true, animeStyle: 'anime-shonen' })
    )

    episodes.forEach((ep) => {
      expect(ep.prompt).toContain('bold clean linework')
      expect(ep.prompt).toContain('consistent character design across every episode')
    })
  })

  it('omits the voiceover section when a narration is empty', () => {
    const episodes = buildStoryPrompts(
      createStoryState({
        storyEpisodes: [
          { narration: '' },
          { narration: 'continuing.' },
          { narration: 'the end.' },
        ],
      })
    )

    expect(episodes[0].prompt).not.toContain('spoken voiceover')
    expect(episodes[1].prompt).toContain('spoken voiceover')
  })

  it('joins all episodes into one copy-ready block with separators', () => {
    const episodes = buildStoryPrompts(createStoryState())
    const combined = assembleStoryPrompts(episodes)

    expect(combined).toContain('--- EPISODE 1 ---')
    expect(combined).toContain('--- EPISODE 3 ---')
    expect(combined).toContain(episodes[0].prompt)
  })

  it('adds football context and kit for the liverpool story genre', () => {
    const episodes = buildStoryPrompts(createStoryState())

    episodes.forEach((ep) => {
      expect(ep.prompt).toContain('liver bird emblem')
      expect(ep.prompt).toContain('no identifiable real athlete')
      expect(ep.prompt).toContain('2026-27 Liverpool home kit')
      expect(ep.prompt).not.toContain('Hero product focus')
    })
  })

  it('uses the coach touchline outfit as the kit for liverpool story when coach selected', () => {
    const episodes = buildStoryPrompts(createStoryState({ playerProfile: 'iraola' }))

    episodes.forEach((ep) => {
      expect(ep.prompt).toContain('head coach touchline outfit')
      expect(ep.prompt).not.toContain('2026-27 Liverpool home kit')
    })
  })

  it('builds an anonymized cartoon player as the main character for liverpool story', () => {
    const episodes = buildStoryPrompts(
      createStoryState({ playerProfile: 'szoboszlai', playerCelebration: 'knee-slide' })
    )

    episodes.forEach((ep) => {
      expect(ep.prompt).toContain('central / defensive midfielder')
      expect(ep.prompt).toContain('number 8 match kit')
      expect(ep.prompt).not.toContain('Dominik Szoboszlai')
    })
  })

  it('includes the real player name in liverpool story only when opted in', () => {
    const episodes = buildStoryPrompts(
      createStoryState({ playerProfile: 'szoboszlai', includeRealName: true })
    )

    expect(episodes[0].prompt).toContain('loosely inspired by Dominik Szoboszlai')
  })

  it('adds product reference and skips football context for the product story genre', () => {
    const episodes = buildStoryPrompts(
      createStoryState({
        storyGenre: 'product',
        productName: 'เซรั่มวิตามินซี',
        productHighlights: 'ขวดสีส้มใส',
        productImages: [{ id: 'p1', name: 'serum.jpg', url: 'data:image/png;base64,abc' }],
      })
    )

    episodes.forEach((ep) => {
      expect(ep.prompt).toContain('Hero product focus: "เซรั่มวิตามินซี"')
      expect(ep.prompt).toContain('1 attached product image(s)')
      expect(ep.prompt).not.toContain('liver bird emblem')
    })
  })

  it('maps the synopsis scene from the derived segment, not a per-episode field', () => {
    const episodes = buildStoryPrompts(createStoryState())

    expect(episodes[0].prompt).toContain('she opens an ancient book.')
    expect(episodes[1].prompt).toContain('magic light bursts out.')
    expect(episodes[2].prompt).toContain('she steps into a new world.')
  })
})

describe('splitStorySegments', () => {
  it('maps one blank-line paragraph to one episode', () => {
    const segments = splitStorySegments('one.\n\ntwo.\n\nthree.', 3)

    expect(segments).toEqual(['one.', 'two.', 'three.'])
  })

  it('spreads sentences across episodes instead of repeating a paragraph', () => {
    const segments = splitStorySegments('one.\n\ntwo.', 4)

    expect(segments).toEqual([
      'one.',
      'two.',
      'a key story beat for episode 3',
      'a key story beat for episode 4',
    ])
  })

  it('splits a single paragraph into one sentence per episode', () => {
    const segments = splitStorySegments('one. two. three.', 3)

    expect(segments).toEqual(['one.', 'two.', 'three.'])
  })

  it('groups extra paragraphs into episodes without dropping content', () => {
    const segments = splitStorySegments('a.\n\nb.\n\nc.\n\nd.\n\ne.', 3)

    expect(segments).toEqual(['a. b.', 'c. d.', 'e.'])
  })

  it('never repeats a scene segment when the synopsis is too short', () => {
    const segments = splitStorySegments('only one.', 3)

    expect(new Set(segments).size).toBe(segments.length)
  })

  it('falls back to generic beats for an empty synopsis', () => {
    const segments = splitStorySegments('', 3)

    expect(segments[0]).toContain('a key story beat for episode 1')
    expect(segments).toHaveLength(3)
  })
})
