import { neon } from '@neondatabase/serverless'

// Vercel Serverless Function for GET /api/prompts and POST /api/prompts
export default async function handler(req, res) {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({ error: 'DATABASE_URL is not configured' })
  }

  const sql = neon(process.env.DATABASE_URL)

  if (req.method === 'GET') {
    try {
      const rows = await sql`
        SELECT
          id,
          mode,
          subject,
          style,
          aspect_ratio AS "aspectRatio",
          is_product_mode AS "isProductMode",
          product_name AS "productName",
          product_highlights AS "productHighlights",
          camera_movement AS "cameraMovement",
          enable_voiceover AS "enableVoiceover",
          voice_persona AS "voicePersona",
          voice_script AS "voiceScript",
          final_prompt AS "text",
          created_at AS "createdAt"
        FROM prompts
        ORDER BY created_at DESC
        LIMIT 20
      `
      return res.status(200).json(rows)
    } catch (err) {
      console.error('Failed to fetch prompts:', err)
      return res.status(500).json({ error: 'Failed to fetch prompts' })
    }
  }

  if (req.method === 'POST') {
    const {
      mode = 'image',
      subject = '',
      style = 'photorealistic',
      aspectRatio = '9:16',
      isProductMode = false,
      productName = '',
      productHighlights = '',
      cameraMovement = 'slow-push',
      enableVoiceover = false,
      voicePersona = '',
      voiceScript = '',
      finalPrompt = '',
    } = req.body || {}

    if (!finalPrompt.trim()) {
      return res.status(400).json({ error: 'finalPrompt is required' })
    }

    try {
      const rows = await sql`
        INSERT INTO prompts (
          mode,
          subject,
          style,
          aspect_ratio,
          is_product_mode,
          product_name,
          product_highlights,
          camera_movement,
          enable_voiceover,
          voice_persona,
          voice_script,
          final_prompt
        )
        VALUES (
          ${mode},
          ${subject},
          ${style},
          ${aspectRatio},
          ${Boolean(isProductMode)},
          ${productName},
          ${productHighlights},
          ${cameraMovement},
          ${Boolean(enableVoiceover)},
          ${voicePersona},
          ${voiceScript},
          ${finalPrompt.trim()}
        )
        RETURNING
          id,
          mode,
          subject,
          style,
          aspect_ratio AS "aspectRatio",
          is_product_mode AS "isProductMode",
          product_name AS "productName",
          product_highlights AS "productHighlights",
          camera_movement AS "cameraMovement",
          enable_voiceover AS "enableVoiceover",
          voice_persona AS "voicePersona",
          voice_script AS "voiceScript",
          final_prompt AS "text",
          created_at AS "createdAt"
      `
      return res.status(201).json(rows[0])
    } catch (err) {
      console.error('Failed to save prompt:', err)
      return res.status(500).json({ error: 'Failed to save prompt' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
