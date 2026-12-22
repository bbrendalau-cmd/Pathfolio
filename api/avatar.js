/* POST /api/avatar  { photo: <data URL>, options: {...}, code?: <class access code> }
   Turns the student's photo into an avatar with OpenAI's image edit endpoint and returns { image: <data URL> }.
   Your OpenAI key stays here on the server (environment variable OPENAI_API_KEY); the page never sees it.
   The prompt is built only from the fixed choices in avatar-prompt.js, so nobody can send their own prompt. */
const { build } = require('../avatar-prompt.js');

const reference=()=>'data:image/png;base64,'+require('node:fs').readFileSync(require('node:path').join(__dirname,'../img/avatar-template.png')).toString('base64');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: 'The site owner has not added an OpenAI key yet.' });

  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }

  if (process.env.ACCESS_CODE && String(body.code || '').trim() !== process.env.ACCESS_CODE) {
    return res.status(401).json({ error: 'Enter your access code to make an avatar.', needCode: true });
  }

  const photo = String(body.photo || '');
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo) || photo.length > 4200000) {
    return res.status(400).json({ error: 'Upload a JPG, PNG or WebP photo (it is resized for you).' });
  }

  const prompt = build(body.options || {});
  try {
    const r = await fetch('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-sunburst',
        prompt,
        images: [{ image_url: photo }, { image_url: reference() }],
        size: '1024x1536',
        quality: process.env.IMAGE_QUALITY || 'medium',
        background: 'opaque',
        output_format: 'webp',
        output_compression: 90,
        n: 1,

      })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = (j && j.error && j.error.message) || 'The image service returned an error.';
      return res.status(r.status === 400 ? 400 : 502).json({ error: msg });
    }
    const b64 = j && j.data && j.data[0] && j.data[0].b64_json;
    if (!b64) return res.status(502).json({ error: 'No image came back. Try again.' });
    return res.status(200).json({ image: 'data:image/webp;base64,' + b64 });
  } catch (e) {
    return res.status(502).json({ error: 'Could not reach the image service. Try again in a moment.' });
  }
};
