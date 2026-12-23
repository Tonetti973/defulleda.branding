// Generació d'estampats amb un servei d'imatges compatible amb OpenAI.
// Necessita AI_IMAGE_API_KEY i AI_IMAGE_MODEL. Sense claus retorna 503.
// Cada crida passa per un límit per IP i un màxim diari (lib/ai-limit.js, cal DATABASE_URL).

import { aiLimitConfig, checkAiQuota } from '../lib/ai-limit.js';

function clean(value, max = 200) {
  return String(value ?? '').trim().slice(0, max);
}

export function imageGenConfig() {
  const apiKey = (process.env.AI_IMAGE_API_KEY || '').trim();
  const model = (process.env.AI_IMAGE_MODEL || '').trim();
  const url = (process.env.AI_IMAGE_URL || 'https://api.openai.com/v1/images/generations').trim();
  return { apiKey, model, url, enabled: Boolean(apiKey && model) };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Mètode no permès' });
  }

  const prompt = clean(req.body?.prompt, 220);
  if (prompt.length < 3) {
    return res.status(400).json({ error: 'Descriu breument el dibuix que vols generar.' });
  }

  const cfg = imageGenConfig();
  const limitCfg = aiLimitConfig();
  if (!cfg.enabled || !limitCfg.enabled) {
    if (cfg.enabled && !limitCfg.enabled) {
      console.error('Generació d\'estampat: cal DATABASE_URL per activar la protecció d\'abusos.');
    }
    return res.status(503).json({
      error: 'La generació de dissenys amb IA encara no està activada. Pots enviar la comanda igualment o escriure-nos.'
    });
  }

  let quota;
  try {
    quota = await checkAiQuota(req, limitCfg);
  } catch (err) {
    console.error('Límit d\'estampats no operatiu:', err?.message);
    return res.status(503).json({
      error: 'El servei de generació no està disponible ara mateix. Torna-ho a provar més tard.'
    });
  }
  if (!quota.allowed) {
    return res.status(quota.status).json({ error: quota.error });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const payload = {
      model: cfg.model,
      prompt: `Motiu gràfic tèxtil per estampar en roba esportiva, estil net i definit, sense text, logotips ni marques. ${prompt}`,
      n: 1,
      size: '1024x1024'
    };
    if (/^dall-e/i.test(cfg.model)) payload.response_format = 'b64_json';

    const response = await fetch(cfg.url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      console.error('Generació d\'estampat: resposta', response.status);
      return res.status(502).json({ error: 'El servei de generació no ha respost bé. Torna-ho a provar més tard.' });
    }

    const data = await response.json();
    const item = data?.data?.[0];
    let mime = 'image/png';
    let base64 = null;

    if (item?.b64_json) {
      base64 = item.b64_json;
    } else if (item?.url) {
      const imageResponse = await fetch(item.url, { signal: controller.signal });
      if (!imageResponse.ok) throw new Error(`Imatge no descarregable (${imageResponse.status})`);
      const contentType = (imageResponse.headers.get('content-type') || 'image/png').split(';')[0].trim().toLowerCase();
      if (['image/png', 'image/jpeg', 'image/webp'].includes(contentType)) mime = contentType;
      const bytes = Buffer.from(await imageResponse.arrayBuffer());
      base64 = bytes.toString('base64');
    }

    if (!base64) {
      return res.status(502).json({ error: 'El servei de generació no ha retornat cap imatge.' });
    }
    if (base64.length > 5_500_000) {
      return res.status(413).json({ error: 'La imatge generada és massa gran per desar-la.' });
    }

    return res.status(200).json({ ok: true, imatge: `data:${mime};base64,${base64}` });
  } catch (err) {
    console.error('Error a generar-estampat:', err?.name === 'AbortError' ? 'temps exhaurit' : err?.message);
    return res.status(502).json({ error: 'No s’ha pogut generar el disseny. Torna-ho a provar més tard.' });
  } finally {
    clearTimeout(timer);
  }
}
