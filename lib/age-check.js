// Verificació de la majoria d'edat a partir de la foto del DNI/DIC amb un model de visió.
// Sense AI_VISION_API_KEY + AI_VISION_MODEL el resultat queda PENDENT_REVISIO.

export function ageCheckConfig() {
  const apiKey = (process.env.AI_VISION_API_KEY || '').trim();
  const model = (process.env.AI_VISION_MODEL || '').trim();
  const url = (process.env.AI_VISION_URL || 'https://api.openai.com/v1/chat/completions').trim();
  return { apiKey, model, url, enabled: Boolean(apiKey && model) };
}

function pending() {
  return { estat: 'PENDENT_REVISIO', data_naixement: null, major_edat: null };
}

function ageOn(dateString, today = new Date()) {
  const birth = new Date(`${dateString}T00:00:00Z`);
  if (Number.isNaN(birth.getTime())) return null;
  let years = today.getUTCFullYear() - birth.getUTCFullYear();
  const monthDiff = today.getUTCMonth() - birth.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getUTCDate() < birth.getUTCDate())) years -= 1;
  return years;
}

export async function checkAgeFromId({ base64, mime }) {
  const cfg = ageCheckConfig();
  if (!cfg.enabled) return pending();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(cfg.url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0,
        messages: [
          {
            role: 'system',
            content:
              'Ets un verificador documental. Analitzes la imatge d’un document d’identitat (DNI, DIC republicà o equivalent) i retornes NOMÉS un objecte JSON amb les claus: data_naixement (YYYY-MM-DD o null), document_llegible (true/false), tipus_document (text curt). No inventis dades.'
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Extreu la data de naixement del document i indica si és llegible. Retorna només el JSON.' },
              { type: 'image_url', image_url: { url: `data:${mime};base64,${base64}` } }
            ]
          }
        ]
      })
    });
    if (!response.ok) return pending();
    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content || '';
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return pending();
    const parsed = JSON.parse(match[0]);
    const dob = /^\d{4}-\d{2}-\d{2}$/.test(parsed.data_naixement || '') ? parsed.data_naixement : null;
    if (!dob) return pending();
    const years = ageOn(dob);
    if (years === null) return pending();
    const major = years >= 18;
    return {
      estat: major ? 'VERIFICAT_MAJOR' : 'VERIFICAT_MENOR',
      data_naixement: dob,
      major_edat: major,
      tipus_document: parsed.tipus_document || null,
      document_llegible: parsed.document_llegible !== false
    };
  } catch {
    return pending();
  } finally {
    clearTimeout(timer);
  }
}
