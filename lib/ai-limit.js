// Límit d'ús per a la generació d'estampats amb IA.
// Els recomptes es desen a PostgreSQL (Neon) perquè valen per a totes les instàncies del servidor.
// La IP es desa només com a resum SHA-256 amb sal.

import { createHash } from 'node:crypto';
import { neon } from '@neondatabase/serverless';
import { getClientIp } from './geo.js';

const WINDOW_MINUTES = 10;

function envInt(name, fallback) {
  const raw = parseInt(process.env[name] ?? '', 10);
  return Number.isFinite(raw) && raw >= 0 ? raw : fallback;
}

export function aiLimitConfig() {
  const databaseUrl = (process.env.DATABASE_URL || '').trim();
  return {
    databaseUrl,
    maxPerIp: envInt('AI_IMAGE_MAX_PER_IP', 3),
    maxPerIpDay: envInt('AI_IMAGE_MAX_PER_IP_DAY', 10),
    maxDaily: envInt('AI_IMAGE_MAX_DAILY', 50),
    enabled: Boolean(databaseUrl)
  };
}

export function hashIp(ip) {
  const salt = (process.env.AI_IMAGE_SALT || 'de-fulleda-estampat').trim();
  return createHash('sha256').update(`${salt}:${ip || 'desconeguda'}`).digest('hex');
}

// Comprova els límits i apunta la petició. Llança un error si la base de dades falla.
export async function checkAiQuota(req, cfg) {
  const ipHash = hashIp(getClientIp(req));
  const sql = neon(cfg.databaseUrl);

  // Neteja de tant en tant les peticions antigues.
  await sql`DELETE FROM ai_estampat_us WHERE creat_a < NOW() - INTERVAL '7 days'`;

  const [recent] = await sql`
    SELECT COUNT(*)::int AS total FROM ai_estampat_us
    WHERE ip_hash = ${ipHash} AND creat_a > NOW() - make_interval(mins => ${WINDOW_MINUTES})
  `;
  if (recent.total >= cfg.maxPerIp) {
    return {
      allowed: false,
      status: 429,
      error: 'Has fet massa peticions seguides. Espera uns minuts abans de generar un altre disseny.'
    };
  }

  const [ipDay] = await sql`
    SELECT COUNT(*)::int AS total FROM ai_estampat_us
    WHERE ip_hash = ${ipHash} AND dia = (NOW() AT TIME ZONE 'Europe/Madrid')::date
  `;
  if (ipDay.total >= cfg.maxPerIpDay) {
    return {
      allowed: false,
      status: 429,
      error: 'Has arribat al màxim de dissenys generats avui. Torna-ho a provar demà.'
    };
  }

  const [day] = await sql`
    SELECT COUNT(*)::int AS total FROM ai_estampat_us
    WHERE dia = (NOW() AT TIME ZONE 'Europe/Madrid')::date
  `;
  if (day.total >= cfg.maxDaily) {
    return {
      allowed: false,
      status: 429,
      error: 'Avui ja s’han generat tots els dissenys disponibles. Torna-ho a provar demà.'
    };
  }

  await sql`
    INSERT INTO ai_estampat_us (ip_hash, dia)
    VALUES (${ipHash}, (NOW() AT TIME ZONE 'Europe/Madrid')::date)
  `;
  return { allowed: true };
}
