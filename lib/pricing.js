// Preus de les equipacions (en cèntims) i càlcul de totals.
// IVA 21% sobre el subtotal i gestió de comanda 15% sobre el total amb IVA.

export const EQUIPACIONS = {
  samarreta: { nom: 'Samarreta', preuCents: 2060 },
  pantalons: { nom: 'Pantalons', preuCents: 1240 },
  mitges_llises: { nom: 'Mitges llises', preuCents: 495 },
  mitges_personalitzades: { nom: 'Mitges personalitzades', preuCents: 895 }
};

export const IVA_RATE = 0.21;
export const GESTIO_RATE = 0.15;

export function calcularTotals(items) {
  const linies = [];
  let subtotal = 0;

  for (const item of items || []) {
    const producte = EQUIPACIONS[item.producte];
    const quantitat = Number(item.quantitat);
    if (!producte) continue;
    if (!Number.isInteger(quantitat) || quantitat < 1 || quantitat > 2000) continue;
    const importCents = producte.preuCents * quantitat;
    subtotal += importCents;
    linies.push({
      producte: item.producte,
      nom: producte.nom,
      quantitat,
      preuUnitatCents: producte.preuCents,
      importCents
    });
  }

  const ivaCents = Math.round(subtotal * IVA_RATE);
  const ambIvaCents = subtotal + ivaCents;
  const gestioCents = Math.round(ambIvaCents * GESTIO_RATE);
  const totalCents = ambIvaCents + gestioCents;

  return {
    linies,
    subtotalCents: subtotal,
    ivaCents,
    gestioCents,
    totalCents,
    moneda: 'EUR'
  };
}
