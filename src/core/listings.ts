export const properties = [
  {
    name: 'Casa Bruma',
    slug: 'bruma',
    district: 'Punta Hermosa',
    photo: './fachada.webp',
    price: 685000,
    area: 320,
    lot: 490,
    beds: 3,
    baths: 3,
    parking: 2,
    levels: 2,
    stage: 'En proyecto',
    features: [
      'Piscina de borde infinito',
      'Estudio privado',
      'Terraza con vista al mar',
      'Suite con balcón',
      'Paneles solares',
      'Cocina con isla',
    ],
    text: 'Una terraza de piedra conecta la sala con la piscina. Arriba, la celosía de madera protege los dormitorios del sol de la tarde.',
  },
  {
    name: 'Casa Duna',
    slug: 'duna',
    district: 'Asia',
    photo: './duna.webp',
    price: 445000,
    area: 218,
    lot: 380,
    beds: 2,
    baths: 2,
    parking: 2,
    levels: 1,
    stage: 'En construcción',
    features: [
      'Patio central',
      'Piscina privada',
      'Jardín de bajo consumo',
      'Cocina abierta',
      'Terraza cubierta',
      'Acceso sin escaleras',
    ],
    text: 'La casa se organiza en un solo nivel. Un patio protegido del viento reúne la piscina, la sala y un comedor bajo el arco de la terraza.',
  },
  {
    name: 'Refugio Roca',
    slug: 'roca',
    district: 'Punta Negra',
    photo: './roca.webp',
    price: 890000,
    area: 410,
    lot: 635,
    beds: 4,
    baths: 4,
    parking: 3,
    levels: 3,
    stage: 'Entrega inmediata',
    features: [
      'Terrazas escalonadas',
      'Sala de cine',
      'Suite de invitados',
      'Chimenea',
      'Jardín costero',
      'Zona de parrilla',
    ],
    text: 'Tres plantas siguen la pendiente del terreno. La piedra oscura y la madera enmarcan las vistas desde la sala, los dormitorios y la terraza superior.',
  },
]
export type Listing = (typeof properties)[number]
export const price = (value: number) => 'US$ ' + value.toLocaleString('en-US')
export const locationLink = (property: Listing) =>
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(property.district + ', Lima, Perú')
export type Visit = (house: Listing) => void
export function facts(p: Listing) {
  return [
    ['Construidos', p.area + ' m²'],
    ['Terreno', p.lot + ' m²'],
    ['Dormitorios', p.beds],
    ['Baños', p.baths],
    ['Cocheras', p.parking],
    ['Niveles', p.levels],
  ]
}
