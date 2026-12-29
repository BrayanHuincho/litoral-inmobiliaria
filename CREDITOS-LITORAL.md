# Litoral Inmobiliaria

Las viviendas, las etapas de entrega y las cifras comerciales son ilustrativas. Las imágenes se generaron para esta experiencia. Los planos son conceptuales.

El recorrido usa Three.js y texturas de Poly Haven bajo [CC0](https://polyhaven.com/license).

- [Rock Face 03](https://polyhaven.com/a/rock_face_03) · color y normales del terreno
- [Marble 01](https://polyhaven.com/a/marble_01) · piedra
- [Wood Table 001](https://polyhaven.com/a/wood_table_001) · madera

## Desarrollo

Ejecuta `npm run dev` para abrir el servidor de Vite en localhost, puerto 3211. El catálogo se edita en `src/core/listings.ts`. Las solicitudes de demostración se guardan en `var/visitas.ndjson` mediante `inquiries.js` en desarrollo y vista previa. Una publicación estática de `dist` requiere alojar también el endpoint POST /api/visitas para almacenar solicitudes.

Para regenerar las capturas de respaldo tras cambiar la escena, compila con `npm run build`, ejecuta `node scripts/maquetas.mjs` con Chrome instalado y vuelve a compilar para incluir las imágenes en la distribución.

## Cuarcita

La textura `public/litoral/cuarcita.webp` se generó con imagegen integrado y se convirtió a WebP. Se aplica con coordenadas continuas en los muros de Casa Bruma.

Generate a single square seamless, tileable, photorealistic architectural PBR albedo texture map. Orthographic flat scan of one unbroken 3 meter by 3 meter slab of luxury Italian Taj Mahal quartzite, honed warm ivory cream base, pale pearl and white translucent folded strata, soft champagne pale taupe flowing mineral veins crossing from lower left up to upper right, with just a few hairline bronze accents. Beautiful delicate vein variation at multiple scales visible at a distance. Soft medium contrast. Premium boutique hotel lobby natural stone, refined, luminous. Absolutely no grid, no grout lines, no rectangular cuts, no tiles, no geometry, no objects, no text, no background, no seams. Flat uniformly lit edge-to-edge diffuse color only, no shadows or specular reflection. Square seamless repeat texture.