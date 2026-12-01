export const CACHE_TTL = 900; // segundos (15 min)

export const STORES = {
  masonline: {
    slug: 'masonline',
    name: 'Mas Online',
    baseUrl: 'https://www.masonline.com.ar/api/catalog_system/pub/products/search',
    salesChannels: [1, 2, 3, 4, 5, 7],
    eanPrefix: 'alternateIds_Ean',
  },
  carrefour: {
    slug: 'carrefour',
    name: 'Carrefour',
    baseUrl: 'https://www.carrefour.com.ar/api/catalog_system/pub/products/search',
    salesChannels: [1, 3, 5],
    eanPrefix: 'alternateIds_Ean',
  },
  vea: {
    slug: 'vea',
    name: 'Vea',
    baseUrl: 'https://www.vea.com.ar/api/catalog_system/pub/products/search',
    salesChannels: [],
    eanPrefix: 'alternateIds_Ean',
  },
};

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.6422.113 Mobile Safari/537.36',
  'Mozilla/5.0 (Linux; Android 13; SM-S23) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.83 Mobile Safari/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/124.0.6367.111 Mobile/15E148 Safari/604.1',
];

const cache = new Map();

function randomUserAgent() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

function formatProduct(store, producto) {
  if (!producto || !Array.isArray(producto.items) || !producto.items[0]) {
    return null;
  }

  const sku = producto.items[0];
  const seller = (sku.sellers && sku.sellers[0]) || {};
  const offer = seller.commertialRecord || seller.commertialOffer || {};

  const listPrice = typeof offer.ListPrice === 'number' ? offer.ListPrice : 0;
  const price = typeof offer.Price === 'number' ? offer.Price : 0;
  const available =
    typeof offer.AvailableQuantity === 'number' ? offer.AvailableQuantity : 0;

  if (available === 0) {
    return null;
  }

  return {
    success: true,
    store: store.slug,
    store_name: store.name,
    nombre: producto.productName || '',
    marca: producto.brand || '',
    imagen:
      sku.images && sku.images[0] && sku.images[0].imageUrl
        ? sku.images[0].imageUrl
        : '',
    link: producto.link || '',
    precio_lista: listPrice,
    precio_web: price,
    tiene_desc: listPrice > price,
  };
}

async function queryVtex(store, ean, sc) {
  const params = new URLSearchParams();
  params.set('fq', `${store.eanPrefix}:${ean}`);
  if (sc !== null && sc !== undefined) {
    params.set('sc', String(sc));
  }
  const url = `${store.baseUrl}?${params.toString()}`;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const resp = await fetch(url, {
        headers: {
          'User-Agent': randomUserAgent(),
          Accept: 'application/json',
        },
      });
      if (!resp.ok) return null;
      const productos = await resp.json();
      if (!Array.isArray(productos) || productos.length === 0) return null;
      return formatProduct(store, productos[0]);
    } catch (err) {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }
      return null;
    }
  }
  return null;
}

export async function getProductByEan(slug, ean) {
  const store = STORES[slug];
  if (!store) {
    return { success: false, message: 'Supermercado no encontrado' };
  }

  const cacheKey = `${slug}_${ean}`;
  const cached = cache.get(cacheKey);
  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }

  // Intento sin canal de venta primero (algunas tiendas como Vea no lo usan)
  let result = await queryVtex(store, ean, null);

  // Luego intento con cada canal configurado
  if (!result) {
    for (const sc of store.salesChannels) {
      result = await queryVtex(store, ean, sc);
      if (result) break;
    }
  }

  const data =
    result ||
    { success: false, store: slug, message: `Producto no encontrado en ${store.name}` };

  cache.set(cacheKey, { expires: Date.now() + CACHE_TTL * 1000, data });
  return data;
}
