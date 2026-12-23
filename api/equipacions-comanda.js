import crypto from 'node:crypto';
import {
  getDbConfig,
  assertPrivateRepo,
  appendJsonEntry,
  putBinary,
  parseDataUrl,
  extensionForMime
} from '../lib/db-gh.js';
import { getClientIp, lookupIp } from '../lib/geo.js';
import { calcularTotals } from '../lib/pricing.js';

const IMAGE_MIMES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_LOGO_BASE64 = 900_000; // ~650 KB en binari
const MAX_PREVIEW_BASE64 = 4_000_000; // ~3 MB en binari
const MAX_ESTAMPAT_BASE64 = 5_500_000; // imatge generada amb IA (1024 px)

function clean(value, max = 200) {
  return String(value ?? '').trim().slice(0, max);
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function newReference() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `DFB-EQ-${stamp}-${rand}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Mètode no permès' });
  }

  try {
    const body = req.body || {};
    const contacte = body.contacte || {};
    const nom = clean(contacte.nom, 160);
    const email = clean(contacte.email, 160).toLowerCase();
    const telefon = clean(contacte.telefon, 40);
    const notes = clean(contacte.notes, 2000);
    const consent = contacte.consent === true;

    if (!nom || !email || !telefon) {
      return res.status(400).json({ error: 'Falten el nom, el correu o el telèfon de contacte.' });
    }
    if (!isEmail(email)) {
      return res.status(400).json({ error: 'El correu electrònic no és vàlid.' });
    }
    if (!/^[+0-9 ().-]{6,25}$/.test(telefon)) {
      return res.status(400).json({ error: 'El telèfon no és vàlid.' });
    }
    if (!consent) {
      return res.status(400).json({ error: 'Cal acceptar el tractament de dades per enviar la comanda.' });
    }

    const totals = calcularTotals(body.items || []);
    if (totals.linies.length === 0) {
      return res.status(400).json({ error: 'La comanda no té cap unitat. Afegeix com a mínim un producte.' });
    }

    const disseny = body.disseny && typeof body.disseny === 'object' ? body.disseny : {};
    if (JSON.stringify(disseny).length > 150_000) {
      return res.status(413).json({ error: 'El disseny enviat és massa gran.' });
    }

    const dbCfg = getDbConfig();
    if (!dbCfg.enabled) {
      return res.status(503).json({
        error: 'El registre de comandes d’equipacions encara no està actiu. Escriu-nos a defulleda.branding@gmail.com per confirmar la comanda.'
      });
    }

    try {
      await assertPrivateRepo(dbCfg);
    } catch (err) {
      console.error('DATABASE_GH no operatiu:', err.message);
      return res.status(err.code === 'REPO_NOT_PRIVATE' ? 409 : 503).json({
        error:
          err.code === 'REPO_NOT_PRIVATE'
            ? 'El registre segur de dades no està actiu (el repositori ha de ser privat). Escriu-nos per correu per confirmar la comanda.'
            : 'El registre segur de dades no està disponible en aquest moment. Torna-ho a provar més tard.'
      });
    }

    const referencia = newReference();
    const geo = await lookupIp(getClientIp(req));
    const fitxers = { preview: null, logos: [], estampats: [] };
    const publicPaths = [];

    const preview = parseDataUrl(body.previa);
    if (preview) {
      if (!IMAGE_MIMES.includes(preview.mime)) {
        return res.status(400).json({ error: 'La imatge de previsualització ha de ser PNG, JPG o WEBP.' });
      }
      if (preview.base64.length > MAX_PREVIEW_BASE64) {
        return res.status(413).json({ error: 'La imatge de previsualització és massa gran.' });
      }
      const nomFitxer = `comandes/${referencia}-previa.${extensionForMime(preview.mime)}`;
      await putBinary(dbCfg, nomFitxer, preview.base64, `Comanda ${referencia}: previsualització`);
      fitxers.preview = nomFitxer;
      publicPaths.push(nomFitxer);
    }

    const logos = Array.isArray(body.logos) ? body.logos.slice(0, 4) : [];
    for (const logo of logos) {
      const parsed = parseDataUrl(logo?.data);
      const producte = clean(logo?.producte, 40);
      if (!parsed || !IMAGE_MIMES.includes(parsed.mime) || !producte) continue;
      if (parsed.base64.length > MAX_LOGO_BASE64) {
        return res.status(413).json({ error: 'Un dels logotips és massa gran (màxim 650 KB).' });
      }
      const nomFitxer = `comandes/${referencia}-logo-${producte}.${extensionForMime(parsed.mime)}`;
      await putBinary(dbCfg, nomFitxer, parsed.base64, `Comanda ${referencia}: logotip ${producte}`);
      fitxers.logos.push({ producte, fitxer: nomFitxer });
      publicPaths.push(nomFitxer);
    }

    const estampats = Array.isArray(body.estampats) ? body.estampats.slice(0, 4) : [];
    for (const estampat of estampats) {
      const parsed = parseDataUrl(estampat?.data);
      const producte = clean(estampat?.producte, 40);
      if (!parsed || !IMAGE_MIMES.includes(parsed.mime) || !producte) continue;
      if (parsed.base64.length > MAX_ESTAMPAT_BASE64) {
        return res.status(413).json({ error: 'Un dels estampats generats és massa gran.' });
      }
      const nomFitxer = `comandes/${referencia}-estampat-${producte}.${extensionForMime(parsed.mime)}`;
      await putBinary(dbCfg, nomFitxer, parsed.base64, `Comanda ${referencia}: estampat ${producte}`);
      fitxers.estampats.push({ producte, prompt: clean(estampat?.prompt, 300), fitxer: nomFitxer });
      publicPaths.push(nomFitxer);
    }

    const comanda = {
      referencia,
      creat_a: new Date().toISOString(),
      contacte: { nom, email, telefon, notes },
      comanda: totals,
      disseny,
      fitxers,
      ip: geo.ip || null,
      empresa: geo.empresa || '',
      companyia: geo.companyia || '',
      poblacio: geo.poblacio || '',
      regio: geo.regio || '',
      pais: geo.pais || '',
      user_agent: clean(req.headers['user-agent'], 300),
      consentiment_rgpd: true,
      estat: 'REBUDA'
    };

    await appendJsonEntry(dbCfg, 'orders.json', comanda, `Comanda equipació ${referencia} (${totals.totalCents} cèntims)`);

    return res.status(200).json({
      ok: true,
      desat: true,
      referencia,
      totals,
      fitxers: publicPaths
    });
  } catch (err) {
    console.error('Error intern a equipacions-comanda:', err);
    return res.status(500).json({ error: 'Error intern processant la comanda.' });
  }
}
