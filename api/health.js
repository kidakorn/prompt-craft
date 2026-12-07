// Vercel Serverless Function for API health check

export default function handler(_req, res) {
  return res.status(200).json({
    ok: true,
    dbConfigured: Boolean(process.env.DATABASE_URL),
  })
}
