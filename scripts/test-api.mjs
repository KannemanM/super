import { STORES, getProductByEan } from '../lib/store.js';

const EANS = ['7791234567890', '7790175000012', '7501010311083'];

(async () => {
  for (const ean of EANS) {
    console.log('========== EAN', ean, '==========');
    for (const slug of Object.keys(STORES)) {
      try {
        const result = await getProductByEan(slug, ean);
        console.log(`\n[${slug}]`);
        if (result.success) {
          console.log('✓ Encontrado');
          console.log('Producto:', result.nombre);
          console.log('Precio web:', `$${result.precio_web.toFixed(2)}`);
          if (result.tiene_desc) {
            console.log('Precio lista:', `$${result.precio_lista.toFixed(2)} (descuento)`);
          }
        } else {
          console.log('✗ No encontrado:', result.message);
        }
      } catch (err) {
        console.log(`[${slug}] ERROR:`, err.message);
      }
    }
  }
})();