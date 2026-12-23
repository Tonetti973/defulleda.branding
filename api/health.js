import { getDbConfig } from '../lib/db-gh.js';
import { ageCheckConfig } from '../lib/age-check.js';
import { imageGenConfig } from './generar-estampat.js';
import { aiLimitConfig } from '../lib/ai-limit.js';

export default function handler(req, res) {
  const sumupEnabled = Boolean(
    process.env.SUMUP_API_KEY && process.env.SUMUP_API_KEY.trim().length > 10
  );

  res.status(200).json({
    status: 'ok',
    sumupEnabled,
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    githubDbConfigured: getDbConfig().enabled,
    ageCheckConfigured: ageCheckConfig().enabled,
    imageGenLimitConfigured: aiLimitConfig().enabled,
    imageGenConfigured: imageGenConfig().enabled && aiLimitConfig().enabled
  });
}
