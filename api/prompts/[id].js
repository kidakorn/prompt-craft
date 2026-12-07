import { neon } from '@neondatabase/serverless'

// Vercel Serverless Function for DELETE /api/prompts/:id
export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!process.env.DATABASE_URL) {
    return res.status(503).json({ error: 'DATABASE_URL is not configured' })
  }

  const id = Number(req.query?.id)
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid prompt id' })
  }

  try {
    const sql = neon(process.env.DATABASE_URL)
    await sql`DELETE FROM prompts WHERE id = ${id}`
    return res.status(200).json({ deleted: true, id })
  } catch (err) {
    console.error('Failed to delete prompt:', err)
    return res.status(500).json({ error: 'Failed to delete prompt' })
  }
}
