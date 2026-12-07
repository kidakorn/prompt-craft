// Frontend client for Neon-backed /api/prompts endpoints

export async function fetchPrompts() {
  const res = await fetch('/api/prompts')
  if (!res.ok) throw new Error('API unavailable')
  return res.json()
}

export async function createPromptRecord(payload) {
  const res = await fetch('/api/prompts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Failed to save prompt')
  return res.json()
}

export async function deletePromptRecord(id) {
  const res = await fetch(`/api/prompts/${id}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('Failed to delete prompt')
  return res.json()
}
