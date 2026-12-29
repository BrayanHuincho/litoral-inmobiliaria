
Sitio publicado: [litoral-inmobiliaria.vercel.app](https://litoral-inmobiliaria.vercel.app)


# Litoral Inmobiliaria

Sitio conceptual de casas en venta en la costa de Lima. Incluye catálogo de propiedades, planos interactivos y el recorrido 3D de Casa Bruma en dos plantas. Los datos y precios son referenciales.

## Requisitos
Node.js 24, npm y Google Chrome.

## Desarrollo
npm ci
npm run dev

Vite abre el sitio en http://localhost:3211.

## Compilar y probar
npm run build
npm test
npm run preview

## Organización
- src/core: datos y funciones compartidas.
- src/ui: interfaz, catálogo, formularios y planos.
- src/scene/architecture: estructura y construcción por etapas.
- src/scene/interiors: habitaciones, mobiliario y acabados.
- src/scene/environment: costa, océano y jardín.
- src/styles: estilos adaptables.
- public/litoral: imágenes, texturas, planos SVG y fichas PDF.
- server: gestión local de consultas.
- scripts y tests: generación de recursos y pruebas.

El formulario necesita un endpoint alojado para recibir consultas reales en producción. Consulta CREDITOS-LITORAL.md para los créditos y licencias.
