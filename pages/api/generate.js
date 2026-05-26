export const config = { api: { bodyParser: { sizeLimit: '10mb' } } }

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const FAL_KEY = process.env.FAL_KEY
  if (!FAL_KEY) return res.status(500).json({ error: 'FAL_KEY not configured' })

  try {
    const { prompt, image_url, style } = req.body

    const fullPrompt = `${prompt}, ${style}, ultra high quality, 4k, commercial product photography`

    let endpoint, body

    if (image_url) {
      endpoint = 'https://fal.run/fal-ai/flux/dev/image-to-image'
      body = {
        prompt: fullPrompt,
        image_url,
        strength: 0.75,
        num_inference_steps: 28,
        guidance_scale: 7.5,
      }
    } else {
      endpoint = 'https://fal.run/fal-ai/flux/dev'
      body = {
        prompt: fullPrompt,
        num_inference_steps: 28,
        guidance_scale: 7.5,
        image_size: 'square_hd',
      }
    }

    const falRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Key ${FAL_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!falRes.ok) {
      const err = await falRes.json().catch(() => ({}))
      return res.status(falRes.status).json({ error: err.detail || err.message || 'Fal.ai error' })
    }

    const data = await falRes.json()
    const imageUrl = data?.images?.[0]?.url || data?.image?.url || data?.output?.[0]

    if (!imageUrl) return res.status(500).json({ error: 'No image returned from Fal.ai' })

    return res.status(200).json({ imageUrl })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' })
  }
}
