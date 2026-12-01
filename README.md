# SuperScanner — Standalone (Vercel)

Escáner de códigos de barras y comparador de precios de supermercados argentinos
(Mas Online, Carrefour, Vea). Funciona sin WordPress: frontend estático +
funciones serverless de Vercel.

## Estructura

```
api/precio/[slug]/[ean].js   → función serverless (API REST)
lib/store.js                  → lógica de consulta a las APIs VTEX de cada tienda
public/index.html             → frontend
public/style.css              → estilos
public/scanner.js             → lógica del escáner y resultados
vercel.json                   → headers CORS
```

## Endpoints

```
GET /api/precio/masonline/7791234567890
GET /api/precio/carrefour/7791234567890
GET /api/precio/vea/7791234567890
```

Respuesta:

```json
{
  "success": true,
  "store": "masonline",
  "store_name": "Mas Online",
  "nombre": "Leche En Polvo La Lechera 800 G",
  "marca": "La Lechera",
  "imagen": "https://...",
  "link": "https://...",
  "precio_lista": 13189,
  "precio_web": 13189,
  "tiene_desc": false
}
```

Si no se encuentra:

```json
{ "success": false, "store": "masonline", "message": "Producto no encontrado en Mas Online" }
```

## Cómo probar en local

Requiere Node 18+.

```bash
# Instalar Vercel CLI
npm i -g vercel

# Iniciar servidor local (simula funciones serverless)
vercel dev
```

Luego abrir `http://localhost:3000`.

## Desplegar en Vercel

1. Subir este repo a GitHub.
2. Conectar el repositorio en [vercel.com](https://vercel.com).
3. Framework preset: **None** (o "Other").
4. Directorios detectados automáticamente: `public/` (estático) y `api/` (serverless).

### Deploy manual desde CLI

```bash
vercel login
vercel
vercel --prod
```

## Notas

- La consulta a cada supermercado se hace directamente a su API VTEX pública.
- Cada respuesta se cachea 15 minutos (memoria de la función).
- El escáner usa `html5-qrcode` y requiere HTTPS y permisos de cámara.
- Los headers CORS están abiertos (`*`) para permitir embebido en otros sitios.
