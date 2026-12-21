import { neon } from '@neondatabase/serverless';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Mètode no permès' });
  }

  try {
    const { clientName, clientEmail, clientPhone, projectType, notes } = req.body || {};

    if (!clientName || !clientEmail || !clientPhone || !projectType) {
      return res.status(400).json({ error: 'Falten camps obligatoris.' });
    }

    const referencia = `DFB-${Date.now().toString().slice(-6)}`;
    const sumupKey = (process.env.SUMUP_API_KEY || '').trim();
    const sumupEnabled = sumupKey.length > 10;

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

    if (!sumupEnabled) {
      return res.status(200).json({
        ok: true,
        sumupActive: false,
        referencia,
        message: 'Sol·licitud desada. La passarel·la SumUp de 60 € es troba temporalment en espera d’activació; ens posarem en contacte amb tu per confirmar la visita.'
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

    if (process.env.DATABASE_URL && checkoutData.id) {
      const sql = neon(process.env.DATABASE_URL);
      await sql`
        UPDATE leads_visites SET sumup_checkout_id = ${checkoutData.id}
        WHERE referencia = ${referencia}
      `;
    }

    return res.status(200).json({
      ok: true,
      sumupActive: true,
      referencia,
      checkoutId: checkoutData.id,
      checkoutUrl: checkoutData.checkout_url || null
    });
  } catch (err) {
    console.error('Error intern a sumup-checkout:', err);
    return res.status(500).json({ error: 'Error intern processant la sol·licitud.' });
  }
}
