// Emmagatzematge a GitHub (DATABASE_GH). Els arxius viuen en un repositori PRIVAT.
// Si no hi ha token configurat, el mòdul queda en mode espera (enabled = false).

const GH_API = (process.env.GITHUB_DB_API || 'https://api.github.com').replace(/\/+$/, '');

export function getDbConfig() {
  const token = (process.env.GITHUB_DB_TOKEN || '').trim();
  const repo = (process.env.GITHUB_DB_REPO || 'Tonetti973/DATABASE_GH').trim();
  const branch = (process.env.GITHUB_DB_BRANCH || 'main').trim();
  const dir = (process.env.GITHUB_DB_PATH || 'DATABASE_GH').replace(/^\/+|\/+$/g, '');
  return { token, repo, branch, dir, enabled: token.length >= 20 };
}

function dbError(message, code) {
  const err = new Error(message);
  err.code = code;
  return err;
}

async function ghRequest(cfg, method, path, body) {
  const response = await fetch(`${GH_API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'defulleda-branding-web',
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }
  return { ok: response.ok, status: response.status, data };
}

// Comprova que el repositori de dades sigui privat. No s'escriu cap dada personal si és públic.
export async function assertPrivateRepo(cfg) {
  const res = await ghRequest(cfg, 'GET', `/repos/${cfg.repo}`);
  if (!res.ok) {
    throw dbError(`No s’ha pogut accedir al repositori de dades (${res.status}).`, 'REPO_UNREACHABLE');
  }
  if (res.data.private !== true) {
    throw dbError('El repositori de dades ha de ser privat per desar-hi dades personals.', 'REPO_NOT_PRIVATE');
  }
  return true;
}

export function dbFilePath(cfg, name) {
  const clean = String(name).replace(/^\/+/, '');
  return cfg.dir ? `${cfg.dir}/${clean}` : clean;
}

export async function getFile(cfg, name) {
  const path = dbFilePath(cfg, name);
  const res = await ghRequest(
    cfg,
    'GET',
    `/repos/${cfg.repo}/contents/${encodeURI(path)}?ref=${encodeURIComponent(cfg.branch)}`
  );
  if (res.status === 404) return null;
  if (!res.ok) throw dbError(`Error llegint ${path} (${res.status}).`, 'READ_FAILED');
  return {
    sha: res.data.sha,
    content: Buffer.from(res.data.content || '', 'base64').toString('utf8')
  };
}

export async function putFile(cfg, name, base64Content, message, sha) {
  const path = dbFilePath(cfg, name);
  const payload = {
    message,
    content: Buffer.from(base64Content, 'base64').toString('base64'),
    branch: cfg.branch
  };
  if (sha) payload.sha = sha;
  const res = await ghRequest(cfg, 'PUT', `/repos/${cfg.repo}/contents/${encodeURI(path)}`, payload);
  if (!res.ok) {
    const code = res.status === 409 || res.status === 422 ? 'CONFLICT' : 'WRITE_FAILED';
    throw dbError(`Error escrivint ${path} (${res.status}): ${res.data.message || ''}`, code);
  }
  return res.data;
}

export async function putBinary(cfg, name, base64Content, message) {
  const existing = await getFile(cfg, name);
  return putFile(cfg, name, base64Content, message, existing ? existing.sha : undefined);
}

export async function appendJsonEntry(cfg, name, entry, message) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const existing = await getFile(cfg, name);
    let list = [];
    if (existing && existing.content.trim()) {
      try {
        const parsed = JSON.parse(existing.content);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        list = [];
      }
    }
    list.push(entry);
    const encoded = Buffer.from(JSON.stringify(list, null, 2) + '\n', 'utf8').toString('base64');
    try {
      await putFile(cfg, name, encoded, message, existing ? existing.sha : undefined);
      return true;
    } catch (err) {
      if (err.code !== 'CONFLICT' || attempt === 3) throw err;
    }
  }
  return false;
}

export async function patchJsonEntry(cfg, name, id, patch, message) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const existing = await getFile(cfg, name);
    if (!existing) return false;
    const list = JSON.parse(existing.content);
    const index = list.findIndex((item) => item.id === id);
    if (index === -1) return false;
    list[index] = { ...list[index], ...patch };
    const encoded = Buffer.from(JSON.stringify(list, null, 2) + '\n', 'utf8').toString('base64');
    try {
      await putFile(cfg, name, encoded, message, existing.sha);
      return true;
    } catch (err) {
      if (err.code !== 'CONFLICT' || attempt === 3) throw err;
    }
  }
  return false;
}

// Separa un "data:image/png;base64,...." en { mime, base64 }.
export function parseDataUrl(value) {
  if (typeof value !== 'string') return null;
  const match = value.match(/^data:([a-z0-9.+/-]+);base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!match) return null;
  return { mime: match[1].toLowerCase(), base64: match[2].replace(/\s+/g, '') };
}

export function extensionForMime(mime) {
  const map = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'application/pdf': 'pdf'
  };
  return map[mime] || '';
}
