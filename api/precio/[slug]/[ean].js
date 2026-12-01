import { getProductByEan, STORES } from '../../../lib/store.js';

export default async function handler(req, res) {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }

  const { slug, ean } = req.query;

  if (!slug || !STORES[slug]) {
    return res.status(404).json({ success: false, message: 'Supermercado no encontrado' });
  }

  if (!ean || !/^\d{8,13}$/.test(String(ean))) {
    return res.status(400).json({ success: false, message: 'Código EAN inválido' });
  }

  try {
    const result = await getProductByEan(slug, String(ean));
    if (!result.success) {
      return res.status(404).json(result);
    }
    return res.status(200).json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
}
