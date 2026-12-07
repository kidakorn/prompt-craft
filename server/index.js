import 'dotenv/config'
import express from 'express'
import { neon } from '@neondatabase/serverless'

const app = express()
const port = Number(process.env.PORT) || 3001

app.use(express.json())

// Return a Neon SQL client or null if DATABASE_URL is not configured
function getSql() {
  if (!process.env.DATABASE_URL) return null
  return neon(process.env.DATABASE_URL)
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    dbConfigured: Boolean(process.env.DATABASE_URL),
  })
})

app.get('/api/prompts', async (_req, res) => {
  const sql = getSql()
  if (!sql) {
    return res.status(503).json({ error: 'DATABASE_URL is not configured' })
  }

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
    return res.json(rows)
  } catch (err) {
    console.error('Failed to fetch prompts:', err)
    return res.status(500).json({ error: 'Failed to fetch prompts' })
  }
})

app.post('/api/prompts', async (req, res) => {
  const sql = getSql()
  if (!sql) {
    return res.status(503).json({ error: 'DATABASE_URL is not configured' })
  }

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
})

app.delete('/api/prompts/:id', async (req, res) => {
  const sql = getSql()
  if (!sql) {
    return res.status(503).json({ error: 'DATABASE_URL is not configured' })
  }

  const id = Number(req.params.id)
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid prompt id' })
  }

  try {
    await sql`DELETE FROM prompts WHERE id = ${id}`
    return res.json({ deleted: true, id })
  } catch (err) {
    console.error('Failed to delete prompt:', err)
    return res.status(500).json({ error: 'Failed to delete prompt' })
  }
})

app.listen(port, () => {
  console.log(`PromptCraft API listening on http://localhost:${port}`)
})
