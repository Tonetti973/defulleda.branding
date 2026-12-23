# de Fulleda BRANDING

Lloc corporatiu multipàgina de de Fulleda BRANDING.

## Executar localment

```bash
python3 -m http.server 4173
```

Obre `http://localhost:4173`.

Els endpoints serverless `/api/health`, `/api/sumup-checkout`, `/api/equipacions-comanda` i `/api/generar-estampat` requereixen desplegament amb Vercel i les variables descrites a `.env.example`.

## Configurador d'equipacions

`equipacions.html` inclou una vista il·lustrada (SVG) i una vista 3D amb gir 360° (`kit3d.js`). Three.js està allotjat a `assets/vendor/` perquè la CSP només permet scripts del mateix origen. L'opció «Estampat amb IA» crida `/api/generar-estampat`; cal configurar `AI_IMAGE_API_KEY`, `AI_IMAGE_MODEL` i, si escau, `AI_IMAGE_URL`. L'endpoint només s'activa si també hi ha `DATABASE_URL` amb la taula `ai_estampat_us` (`db/schema.sql`): aplica un límit per IP (3 crides cada 10 minuts i 10 al dia) i un màxim de 50 generacions al dia per al lloc. Es poden ajustar amb `AI_IMAGE_MAX_PER_IP`, `AI_IMAGE_MAX_PER_IP_DAY` i `AI_IMAGE_MAX_DAILY`; la IP es desa només com a resum SHA-256 amb sal (`AI_IMAGE_SALT`).

## Dades (DATABASE_GH)

Els perfils d'usuari, les imatges del DNI/DIC i les comandes d'equipacions (previsualització, logotips i estampats) es desen a GitHub mitjançant l'API de continguts. Cal un repositori **privat** i un token amb permís d'escriptura (`GITHUB_DB_TOKEN`). Veure `DATABASE_GH/README.md`.
