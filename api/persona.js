/* POST /api/persona  { skills, languages, traits, expr }
   Writes the icons, greetings and notes around a student's avatar with an OpenAI text model.
   Returns { items: [...], notes: [...] }. The page falls back to its built-in list if this fails. */
const { build } = require('../persona-prompt.js');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: 'No OpenAI key on the server.' });
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  if(process.env.ACCESS_CODE&&String(body.code||'').trim()!==process.env.ACCESS_CODE)return res.status(401).json({error:'Access code required.'});
  try {
    const r = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.OPENAI_TEXT_MODEL || 'gpt-6-luna',
        store:false, input: build(body),
        text: { format: { type: 'json_object' } }
      })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ error: (j.error && j.error.message) || 'Text model error.' });
    const text = j.output_text || (j.output || []).flatMap(o => o.content || []).filter(c => c.type === 'output_text').map(c => c.text).join('');
    const v = JSON.parse(text);
    return res.status(200).json({ items: Array.isArray(v.items) ? v.items : [], notes: Array.isArray(v.notes) ? v.notes : [] });
  } catch (e) {
    return res.status(502).json({ error: 'Could not write the notes right now.' });
  }
};
