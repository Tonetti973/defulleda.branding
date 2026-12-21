CREATE TABLE IF NOT EXISTS leads_visites (
  id SERIAL PRIMARY KEY,
  referencia VARCHAR(32) UNIQUE NOT NULL,
  nom_client VARCHAR(160) NOT NULL,
  email VARCHAR(160) NOT NULL,
  telefon VARCHAR(40) NOT NULL,
  tipus_solucio VARCHAR(80) NOT NULL,
  notes TEXT,
  import_eur NUMERIC(10, 2) DEFAULT 60.00,
  estat_pagament VARCHAR(30) DEFAULT 'PENDENT_ACTIVACIO_SUMUP',
  sumup_checkout_id VARCHAR(120),
  creat_a TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_leads_email ON leads_visites(email);
CREATE INDEX IF NOT EXISTS idx_leads_estat ON leads_visites(estat_pagament);
