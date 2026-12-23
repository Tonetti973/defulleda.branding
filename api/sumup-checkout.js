import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import {
  getDbConfig,
  assertPrivateRepo,
  appendJsonEntry,
  patchJsonEntry,
  putBinary,
  parseDataUrl,
  extensionForMime
} from '../lib/db-gh.js';
import { getClientIp, lookupIp } from '../lib/geo.js';
import { checkAgeFromId, ageCheckConfig } from '../lib/age-check.js';

const DNI_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_DNI_BASE64 = 4_400_000; // ~3,3 MB en binari

function clean(value, max = 200) {
  return String(value ?? '').trim().slice(0, max);
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function isProton(email) {
  return /@(proton\.me|protonmail\.(com|ch|net))$/i.test(email);
}

function normalizeTelegram(value) {
  const username = clean(value, 40).replace(/^@+/, '');
  if (!/^[A-Za-z0-9_]{5,32}$/.test(username)) return null;
  return `@${username}`;
}

function normalizeAvatarUrl(value, email) {
  const raw = clean(value, 500);
  if (raw) {
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:') return null;
      return url.toString();
    } catch {
      return null;
    }
  }
  const hash = crypto.createHash('md5').update(email.toLowerCase()).digest('hex');
  return `https://www.gravatar.com/avatar/${hash}?d=identicon&s=200`;
}

function newUserId() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `USR-${stamp}-${rand}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Mètode no permès' });
  }

  try {
    const body = req.body || {};
    const clientName = clean(body.clientName, 160);
    const clientEmail = clean(body.clientEmail, 160).toLowerCase();
    const clientPhone = clean(body.clientPhone, 40);
    const projectType = clean(body.projectType, 80);
    const notes = clean(body.notes, 2000);
    const telegram = normalizeTelegram(body.telegram);
    const consent = body.consent === true;

    if (!clientName || !clientEmail || !clientPhone || !projectType) {
      return res.status(400).json({ error: 'Falten camps obligatoris.' });
    }
    if (!isEmail(clientEmail)) {
      return res.status(400).json({ error: 'El correu electrònic no és vàlid.' });
    }
    if (!/^[+0-9 ().-]{6,25}$/.test(clientPhone)) {
      return res.status(400).json({ error: 'El telèfon no és vàlid.' });
    }
    if (!telegram) {
      return res.status(400).json({ error: 'Cal un usuari de Telegram vàlid (5 a 32 caràcters: lletres, números o guió baix).' });
    }
    if (!consent) {
      return res.status(400).json({ error: 'Cal acceptar el tractament de dades per continuar.' });
    }

    const avatarUrl = normalizeAvatarUrl(body.avatarUrl, clientEmail);
    if (!avatarUrl) {
      return res.status(400).json({ error: 'L’enllaç de la foto de perfil ha de començar per https://' });
    }

    const dni = parseDataUrl(body.dni);
    if (!dni || !DNI_MIMES.includes(dni.mime)) {
      return res.status(400).json({ error: 'Cal adjuntar una foto del DNI o del DIC (JPG, PNG, WEBP o PDF).' });
    }
    if (dni.base64.length > MAX_DNI_BASE64) {
      return res.status(413).json({ error: 'La imatge del DNI/DIC és massa gran (màxim 3 MB).' });
    }
    const dniExt = extensionForMime(dni.mime);

    // El repositori de dades ha de ser privat abans de desar-hi res.
    const dbCfg = getDbConfig();
    if (dbCfg.enabled) {
      try {
        await assertPrivateRepo(dbCfg);
      } catch (err) {
        console.error('DATABASE_GH no operatiu:', err.message);
        return res.status(err.code === 'REPO_NOT_PRIVATE' ? 409 : 503).json({
          error:
            err.code === 'REPO_NOT_PRIVATE'
              ? 'El registre segur de dades no està actiu (el repositori ha de ser privat). Contacta amb de Fulleda BRANDING per correu.'
              : 'El registre segur de dades no està disponible en aquest moment. Torna-ho a provar més tard o escriu-nos per correu.'
        });
      }
    }

    const clientIp = getClientIp(req);
    const [geo, age] = await Promise.all([
      lookupIp(clientIp),
      checkAgeFromId({ base64: dni.base64, mime: dni.mime })
    ]);

    if (age.major_edat === false) {
      return res.status(403).json({
        error: 'Segons el document adjunt, no ets major d’edat. Només les persones majors d’edat poden contractar el servei.'
      });
    }

    const referencia = `DFB-${Date.now().toString().slice(-6)}`;
    const userId = newUserId();
    const sumupKey = (process.env.SUMUP_API_KEY || '').trim();
    const sumupEnabled = sumupKey.length > 10;

    const perfil = {
      id: userId,
      creat_a: new Date().toISOString(),
      nom_complet: clientName,
      email: clientEmail,
      email_proton: isProton(clientEmail),
      telefon: clientPhone,
      telegram,
      foto_perfil: avatarUrl,
      dni_fitxer: `dni/${userId}.${dniExt}`,
      dni_mime: dni.mime,
      verificacio_edat: {
        estat: age.estat,
        data_naixement: age.data_naixement || null,
        major_edat: age.major_edat,
        comprovat_a: new Date().toISOString()
      },
      referencia,
      tipus_solucio: projectType,
      notes,
      ip: geo.ip || null,
      empresa: geo.empresa || '',
      companyia: geo.companyia || '',
      poblacio: geo.poblacio || '',
      regio: geo.regio || '',
      pais: geo.pais || '',
      mobil: geo.mobil,
      user_agent: clean(req.headers['user-agent'], 300),
      consentiment_rgpd: true,
      consentiment_a: new Date().toISOString(),
      estat_pagament: sumupEnabled ? 'PENDENT_PAGAMENT' : 'LEAD_REGISTRAT_SENSE_TPV',
      sumup_checkout_id: null,
      resend_perfil: null
    };

    let githubDb = dbCfg.enabled ? 'desat' : 'espera';
    if (dbCfg.enabled) {
      try {
        await putBinary(dbCfg, perfil.dni_fitxer, dni.base64, `Alta usuari ${userId}: DNI/DIC (${referencia})`);
        await appendJsonEntry(dbCfg, 'users.json', perfil, `Alta usuari ${userId} (${referencia})`);
      } catch (err) {
        console.error('Error desant a DATABASE_GH:', err.message);
        return res.status(502).json({ error: 'No s’ha pogut desar el perfil d’usuari. Torna-ho a provar més tard.' });
      }
    }

    if (process.env.DATABASE_URL) {
      const sql = neon(process.env.DATABASE_URL);
      await sql`
        INSERT INTO leads_visites (
          referencia, nom_client, email, telefon, tipus_solucio, notes, import_eur,
          estat_pagament
        ) VALUES (
          ${referencia}, ${clientName}, ${clientEmail}, ${clientPhone},
          ${projectType}, ${notes || ''}, 60.00,
          ${sumupEnabled ? 'PENDENT_PAGAMENT' : 'LEAD_REGISTRAT_SENSE_TPV'}
        )
      `;
    }

    const respostaBase = {
      ok: true,
      referencia,
      usuariId: userId,
      correuProton: perfil.email_proton,
      verificacioEdat: age.estat,
      githubDb
    };

    if (!sumupEnabled) {
      return res.status(200).json({
        ...respostaBase,
        sumupActive: false,
        message:
          age.estat === 'PENDENT_REVISIO'
            ? 'Sol·licitud desada. La verificació de la majoria d’edat i la passarel·la SumUp de 60 € queden pendents d’activació; ens posarem en contacte amb tu per confirmar la visita.'
            : 'Sol·licitud desada. La passarel·la SumUp de 60 € es troba temporalment en espera d’activació; ens posarem en contacte amb tu per confirmar la visita.'
      });
    }

    const sumupResponse = await fetch('https://api.sumup.com/v0.1/checkouts', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${sumupKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        checkout_reference: referencia,
        amount: 60.00,
        currency: 'EUR',
        merchant_code: process.env.SUMUP_MERCHANT_CODE,
        description: `Visita Professional 1h (Descomptable) - ${projectType}`,
        return_url: `${process.env.PUBLIC_BASE_URL || ''}/consulta.html?ref=${referencia}`
      })
    });

    const checkoutData = await sumupResponse.json();

    if (!sumupResponse.ok) {
      return res.status(502).json({ error: 'Error creant el checkout a SumUp', details: checkoutData });
    }

    if (dbCfg.enabled && checkoutData.id) {
      try {
        await patchJsonEntry(dbCfg, 'users.json', userId, { sumup_checkout_id: checkoutData.id }, `Checkout SumUp ${referencia}`);
      } catch (err) {
        console.error('No s’ha pogut actualitzar el checkout a DATABASE_GH:', err.message);
      }
    }

    if (process.env.DATABASE_URL && checkoutData.id) {
      const sql = neon(process.env.DATABASE_URL);
      await sql`
        UPDATE leads_visites SET sumup_checkout_id = ${checkoutData.id}
        WHERE referencia = ${referencia}
      `;
    }

    return res.status(200).json({
      ...respostaBase,
      sumupActive: true,
      checkoutId: checkoutData.id,
      checkoutUrl: checkoutData.checkout_url || null
    });
  } catch (err) {
    console.error('Error intern a sumup-checkout:', err);
    return res.status(500).json({ error: 'Error intern processant la sol·licitud.' });
  }
}
