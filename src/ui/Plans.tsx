import { goTo } from '../core/motion'
import { distance, stops } from '../scene/route'
import { useState, useRef, useLayoutEffect } from 'react'
import { Arrow } from './Residence'
const floors = [
  {
    name: 'Primera planta',
    rooms: [
      {
        title: 'Sala y comedor',
        area: [80, 240, 640, 234],
        text: 'Los ventanales se deslizan para unir la sala y el comedor con la terraza y la piscina.',
      },
      {
        title: 'Cocina',
        area: [440, 80, 280, 160],
        text: 'La isla queda frente a la mesa del comedor, con espacio para circular a ambos lados.',
      },
      {
        title: 'Estudio',
        area: [80, 80, 200, 160],
        text: 'Una puerta separa la zona de trabajo de la sala. El escritorio ocupa la pared del fondo.',
      },
    ],
  },
  {
    name: 'Segunda planta',
    rooms: [
      {
        title: 'Suite principal',
        area: [80, 240, 200, 234],
        text: 'El dormitorio principal ocupa el extremo de la fachada junto al balcón con vista al mar.',
      },
      {
        title: 'Dormitorios',
        area: [280, 240, 440, 234],
        text: 'Dos habitaciones contiguas comparten la orientación al Pacífico. Los listones de madera filtran el sol de la tarde.',
      },
      {
        title: 'Baños',
        area: [80, 80, 200, 160],
        second: [524, 80, 196, 160],
        text: 'Los baños se ubican en los extremos de la planta, dejando el frente al mar para los tres dormitorios.',
      },
    ],
  },
]
function visitRoom(index: number) {
  const scene = document.getElementById('construccion')!
  const top =
    scene.offsetTop + scene.firstElementChild!.clientHeight * distance(6 + stops[index][0])
  goTo(top)
}
const roomsByFloor = [
  [2, 4, 5],
  [12, 9, 8],
]
type Selection = {
  floor: number
  room: number
  focus: (n: number) => void
  select: (n: number) => void
}
function PlanDrawing({
  floor,
  room,
  focus,
  zoom = 1,
}: Omit<Selection, 'select'> & {
  zoom?: number
}) {
  const { name, rooms } = floors[floor]
  const active = rooms[room]
  const areas = (r: typeof active) => [r.area, ...('second' in r && r.second ? [r.second] : [])]
  const cut = areas(active)
    .map(([x, y, w, h]) => 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'Z')
    .join(' ')
  return (
    <svg
      className="drawing"
      viewBox="0 0 800 580"
      style={{ width: zoom * 100 + '%', height: zoom === 1 ? '100%' : zoom * 100 + '%' }}
      aria-label={name + ' · ' + active.title}
    >
      <image href={'./planta' + floor + '.svg'} width="800" height="580" />
      <g key={active.title} className="selection" pointerEvents="none">
        <path fill="#f8f7eff0" opacity=".56" fillRule="evenodd" d={'M76 76H724V481H76Z ' + cut} />
        {areas(active).map(([x, y, w, h]) => (
          <g key={x}>
            <rect
              x={x + 4}
              y={y + 4}
              width={w - 8}
              height={h - 8}
              stroke="#017466"
              strokeWidth="4"
              fill="#00a98a33"
            />
            <g transform={'translate(' + (x + 22) + ' ' + (y + 22) + ')'}>
              <circle r="15" fill="#00574d" stroke="#fffdf4" strokeWidth="2" />
              <path
                d="M-7 0l5 5 9-10"
                fill="none"
                stroke="#fff"
                strokeWidth="2.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        ))}
      </g>
      {rooms.map((r, i) => (
        <g
          key={r.title}
          role="button"
          tabIndex={0}
          aria-pressed={i === room}
          aria-label={'Seleccionar ' + r.title}
          onClick={() => focus(i)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              focus(i)
            }
          }}
        >
          {areas(r).map(([x, y, w, h]) => (
            <rect key={x} x={x} y={y} width={w} height={h} fill="transparent" />
          ))}
        </g>
      ))}
    </svg>
  )
}
export function Plans({
  floor,
  room,
  select,
  focus,
  expand,
}: Selection & {
  expand: () => void
}) {
  const rooms = floors[floor].rooms
  const stop = roomsByFloor[floor][room]
  const file = './planta' + floor + '.svg'
  return (
    <section id="planos" className="block plans">
      <div data-reveal>
        <h2>Los planos</h2>
        <div className="tabs">
          {floors.map(({ name }, i) => (
            <button
              key={name}
              aria-pressed={floor === i}
              onClick={() => {
                select(i)
                focus(0)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="rooms">
          {rooms.map(({ title, text }, i) => (
            <button key={title} onClick={() => focus(i)} aria-pressed={room === i}>
              <img loading="lazy" alt="" src={'./visita-' + roomsByFloor[floor][i] + '.webp'} />
              <span>
                {title}
                {room === i && <small>{text}</small>}
              </span>
              <Arrow angle={room === i ? 90 : -45} />
            </button>
          ))}
        </div>
        <button className="action room-link" onClick={() => visitRoom(stop)}>
          Recorrer en 3D <Arrow angle={-45} />
        </button>
        <div className="links">
          <a className="text-link" href={file} download={'Casa-Bruma-P' + (floor + 1) + '.svg'}>
            Descargar plano <Arrow angle={90} />
          </a>
          <span>160 m² por planta</span>
        </div>
      </div>
      <div className="blueprint" data-reveal>
        <PlanDrawing floor={floor} room={room} focus={focus} />
        <button onClick={expand} aria-label="Ampliar plano">
          Ampliar <Arrow angle={-45} />
        </button>
      </div>
    </section>
  )
}
export function PlanViewer({ floor, select, room, focus }: Selection) {
  const [zoom, setZoom] = useState(1)
  const paper = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const panel = paper.current
    if (!panel || zoom === 1) return
    const selected = panel.querySelector('[aria-pressed="true"] rect')
    if (!selected) return
    const bounds = panel.getBoundingClientRect(),
      area = selected.getBoundingClientRect()
    panel.scrollBy({
      left: area.left + area.width / 2 - bounds.left - panel.clientWidth / 2,
      top: area.top + area.height / 2 - bounds.top - panel.clientHeight / 2,
      behavior: 'instant',
    })
  }, [zoom, floor, room])
  const file = './planta' + floor + '.svg'
  return (
    <section className="plan-viewer">
      <div className="viewer-heading">
        <h2>Casa Bruma</h2>
        <span>160 m² por planta</span>
      </div>
      <div
        className="plan-paper"
        ref={paper}
        key={floor}
        tabIndex={zoom > 1 ? 0 : undefined}
        aria-label="Plano de Casa Bruma"
      >
        <PlanDrawing floor={floor} room={room} focus={focus} zoom={zoom} />
      </div>
      <div className="viewer-actions">
        <div className="floor-choices">
          {floors.map(({ name }, i) => (
            <button
              key={name}
              aria-pressed={floor === i}
              onClick={() => {
                select(i)
                setZoom(1)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="zoom-actions">
          <button disabled={zoom <= 1} aria-label="Alejar" onClick={() => setZoom(zoom - 0.5)}>
            −
          </button>
          <button aria-label="Ajustar plano a la ventana" onClick={() => setZoom(1)}>
            {zoom * 100}%
          </button>
          <button aria-label="Acercar" disabled={zoom >= 3} onClick={() => setZoom(zoom + 0.5)}>
            +
          </button>
        </div>
        <a download={'Casa-Bruma-P' + (floor + 1) + '.svg'} href={file}>
          Descargar <Arrow angle={90} />
        </a>
      </div>
    </section>
  )
}
