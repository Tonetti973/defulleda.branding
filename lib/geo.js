// Geolocalització aproximada de la IP del visitant (empresa/companyia i població).
// Servei gratuït ip-api.com, sense clau. Si falla, el camp queda buit.

function isPrivateIp(ip) {
  if (!ip) return true;
  const clean = ip.replace(/^::ffff:/i, '');
  if (clean === '::1' || clean === '127.0.0.1') return true;
  if (/^10\./.test(clean)) return true;
  if (/^192\.168\./.test(clean)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(clean)) return true;
  if (/^169\.254\./.test(clean)) return true;
  if (/^(fc|fd|fe80)/i.test(clean)) return true;
  return !/^\d{1,3}(\.\d{1,3}){3}$/.test(clean) && !clean.includes(':');
}

export function getClientIp(req) {
  const headers = req.headers || {};
  const forwarded = headers['x-forwarded-for'] || headers['x-real-ip'] || '';
  const raw = String(forwarded).split(',')[0].trim() || req.socket?.remoteAddress || '';
  return raw.replace(/^::ffff:/i, '').trim();
}

export async function lookupIp(ip) {
  if (!ip || isPrivateIp(ip)) return { ip: ip || null, empresa: '', companyia: '', poblacio: '', regio: '', pais: '', mobil: false, consultat: false };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(
      `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,regionName,city,isp,org,mobile,query`,
      { signal: controller.signal }
    );
    const data = await response.json();
    if (data.status !== 'success') {
      return { ip, empresa: '', companyia: '', poblacio: '', regio: '', pais: '', mobil: false, consultat: false };
    }
    return {
      ip: data.query || ip,
      empresa: data.org || data.isp || '',
      companyia: data.isp || '',
      poblacio: data.city || '',
      regio: data.regionName || '',
      pais: data.country || '',
      mobil: Boolean(data.mobile),
      consultat: true
    };
  } catch {
    return { ip, empresa: '', companyia: '', poblacio: '', regio: '', pais: '', mobil: false, consultat: false };
  } finally {
    clearTimeout(timer);
  }
}
