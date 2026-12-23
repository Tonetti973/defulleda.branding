# DATABASE_GH

Estructura de l’arxiu de dades de de Fulleda BRANDING allotjat a GitHub.

> **Important:** les dades reals (perfils d’usuari, DNI/DIC, comandes i imatges) **no es guarden en aquest repositori**, que és públic. El backend escriu a un repositori **privat** configurat amb les variables `GITHUB_DB_TOKEN`, `GITHUB_DB_REPO`, `GITHUB_DB_BRANCH` i `GITHUB_DB_PATH`. Si el repositori de destí no és privat, l’API refusa escriure-hi.

## Contingut

| Fitxer | Contingut |
| --- | --- |
| `users.json` | Plantilla buida. Perfils d’usuari creats des del formulari de consulta. |
| `orders.json` | Plantilla buida. Comandes del configurador d’equipacions. |
| `dni/` | Fitxers del DNI/DIC dels usuaris (`<id-usuari>.<ext>`). Només al repositori privat. |
| `comandes/` | Previsualitzacions PNG, logotips i estampats generats amb IA de cada comanda. Només al repositori privat. |

## Perfil d’usuari (`users.json`)

Camps mínims creats en enviar el formulari de consulta:

- `id`: identificador intern (`USR-...`).
- `nom_complet`: nom i cognom.
- `email` i `email_proton`: correu electrònic i marca de Proton Mail.
- `telefon`: telèfon de contacte.
- `telegram`: usuari de Telegram (`@usuari`).
- `foto_perfil`: enllaç de Gravatar (es genera amb el correu si no s’indica cap enllaç).
- `dni_fitxer`, `dni_mime`: ruta al repositori privat i tipus de fitxer del DNI/DIC.
- `verificacio_edat`: `estat` (`VERIFICAT_MAJOR`, `VERIFICAT_MENOR` o `PENDENT_REVISIO`), `data_naixement`, `major_edat`, `comprovat_a`.
- `ip`, `empresa`, `companyia`, `poblacio`, `regio`, `pais`, `mobil`: geolocalització aproximada de la IP de connexió.
- `referencia`, `tipus_solucio`, `notes`, `estat_pagament`, `sumup_checkout_id`.
- `consentiment_rgpd`, `consentiment_a`, `user_agent`.
- `resend_perfil`: reservat per tokenitzar l’empremta digital, la signatura digital i les sol·licituds amb Resend.

## Comanda d’equipacions (`orders.json`)

- `referencia` (`DFB-EQ-...`), `creat_a`, `contacte` (`nom`, `email`, `telefon`, `notes`).
- `comanda`: línies (producte, quantitat, preu unitari, import), `subtotalCents`, `ivaCents` (21 %), `gestioCents` (15 %), `totalCents`, `moneda`.
- `disseny`: colors, patró, textos i dorsal de cada producte.
- `fitxers`: previsualització, logotips i estampats generats amb IA (`producte`, `prompt`, `fitxer`) desats a `comandes/`.
- `ip`, `empresa`, `companyia`, `poblacio`, `regio`, `pais`, `user_agent`, `consentiment_rgpd`, `estat`.

## Preus (per unitat, en cèntims)

| Producte | Preu base |
| --- | --- |
| Samarreta | 20,60 € |
| Pantalons | 12,40 € |
| Mitges llises | 4,95 € |
| Mitges personalitzades | 8,95 € |

Càlcul: `subtotal` → `IVA 21 %` → `gestió de comanda 15 %` sobre el total amb IVA. La gestió es mostra com una línia més dins del resum de la comanda.
