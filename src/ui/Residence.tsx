import { price, properties } from '../core/listings'
import { useState, useRef, useEffect } from 'react'
import { Heart } from './Properties'
export const views = [
  {
    name: 'Fachada',
    photo: './fachada.webp',
    alt: 'Casa Bruma frente al mar, con la fachada reflejada en la piscina',
  },
  {
    name: 'Sala de estar',
    photo: './sala.webp',
    alt: 'Sala con ventanales de piso a techo y vista al Pacífico',
  },
  {
    name: 'Terraza',
    photo: './terraza.webp',
    alt: 'Terraza con olivo, tumbonas y piscina frente al mar',
  },
]
export const num = (n: number) => String(n).padStart(2, '0')
export function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      style={{ transform: 'rotate(' + angle + 'deg)' }}
      aria-hidden
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  )
}
export function Brand() {
  return (
    <a className="brand" href="#residencia">
      <img src="./litoral.svg" width="44" height="36" alt="" />
      <span>
        Litoral<small>Inmobiliaria</small>
      </span>
    </a>
  )
}
const links = [
  ['propiedades', 'Propiedades'],
  ['residencia', 'Casa Bruma'],
  ['construccion', 'Construcción 3D'],
  ['galeria', 'Interiores'],
  ['planos', 'Planos'],
  ['nosotros', 'Nosotros'],
] as const
export function Header({
  contact,
  saved,
  favorites,
  all,
}: {
  contact: () => void
  saved: number
  favorites: () => void
  all: () => void
}) {
  const drawer = useRef<HTMLDialogElement>(null)
  const [solid, change] = useState(false)
  useEffect(() => {
    const scroll = () => change(window.scrollY > 64)
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  return (
    <>
      <header className={'mast coast-mast' + (solid ? ' solid' : '')}>
        <div className="mast-links">
          <button
            className="menu-trigger"
            onClick={() => drawer.current?.showModal()}
            aria-label="Abrir menú"
            aria-haspopup="dialog"
          >
            <svg
              width="27"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden
            >
              <path d="M0 7h26M0 15h19" />
            </svg>
            <span>Menú</span>
          </button>
          <a href="#propiedades" onClick={all}>
            Propiedades
          </a>
          <a href="#planos">Planos</a>
        </div>
        <Brand />
        <div className="mast-links mast-end">
          <button
            className="saved-homes"
            aria-label={'Mis favoritos, ' + saved}
            onClick={favorites}
          >
            <svg
              aria-hidden
              width="19"
              height="23"
              viewBox="0 0 20 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            >
              <path d="M3 2.5h14v19l-7-4.7-7 4.7z" />
              {saved > 0 && <path d="M6.5 9.1 9 11.6l4.6-5" strokeLinecap="round" />}
            </svg>
            <span>Guardadas</span>
            {saved > 0 && (
              <b key={saved} aria-hidden="true">
                {num(saved)}
              </b>
            )}
          </button>
          <button className="visit-link" onClick={contact} aria-label="Agendar visita">
            Agendar<span> visita</span> <Arrow angle={-45} />
          </button>
        </div>
      </header>
      <dialog
        ref={drawer}
        className="coast-menu"
        aria-label="Menú principal"
        onClick={(e) => {
          if (e.target === drawer.current) drawer.current.close()
        }}
      >
        <div
          onClick={(e) => {
            if ((e.target as Element).closest('a,button')) drawer.current?.close()
          }}
        >
          <div className="menu-head">
            <Brand />
            <button aria-label="Cerrar menú">
              <svg width="24" height="24" stroke="currentColor">
                <path d="M3 3 21 21M3 21 21 3" />
              </svg>
            </button>
          </div>
          <div role="navigation" aria-label="Principal">
            {links.map(([id, label]) => (
              <a key={id} href={'#' + id} onClick={id === 'propiedades' ? all : undefined}>
                {label}
                <Arrow angle={-45} />
              </a>
            ))}
          </div>
          <div className="menu-end">
            <button onClick={favorites}>
              <Heart on={saved > 0} />
              Favoritos ({saved})
            </button>
            <button onClick={contact}>
              Agendar visita <Arrow angle={-45} />
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
const home = properties[0]
const captions = [
  'Casa en venta en Punta Hermosa. Dos plantas y piscina frente al Pacífico.',
  'Casa en venta con tres dormitorios y sala abierta a la terraza.',
  'Casa en venta en Punta Hermosa con terraza de piedra y piscina privada.',
]
const dimensions = [
  [
    home.area + ' m²',
    'Construidos',
    'M4 26V5h23v9M12 5v8h6m-6 13v-6H4m14-2h9v9h-9zm-2 9H4M2 2h5M2 2v5m28-5h-5m5 0v5',
  ],
  [
    home.beds,
    'Dormitorios',
    'M2 26v-8l3-6V7h22v5l3 6v8M2 19h28M2 24h28M7 16l1-4h6v4zm11 0v-4h6l1 4z',
  ],
  [
    home.baths,
    'Baños',
    'M2 15h28M4 15c1 8 3 10 9 10h6q8 0 9-10M7 15V8a4 4 0 0 1 8 0m-3 3a3 3 0 0 1 6 0zM10 25l-1 3m13-3 1 3',
  ],
  [
    home.parking,
    'Cocheras',
    'M3 28V9l13-6 13 6v19M7 27V17l3-5h12l3 5v10m-18-9h18M7 24h18m-15-3h2m8 0h2',
  ],
] as const
export function Pager({ index, change }: { index: number; change: (i: number) => void }) {
  return (
    <div className="pager">
      <span aria-live="polite">{num(index + 1)}</span>
      <div className="meter">
        <i style={{ transform: 'translateX(' + index * 100 + '%)' }} />
      </div>
      <span>03</span>
      <button className="ring" aria-label="Vista anterior" onClick={() => change((index + 2) % 3)}>
        <Arrow angle={180} />
      </button>
      <button className="ring" aria-label="Vista siguiente" onClick={() => change((index + 1) % 3)}>
        <Arrow />
      </button>
    </div>
  )
}
export function Residence({ details }: { details: () => void }) {
  const [index, change] = useState(0)
  const [visible, setVisible] = useState(true)
  const [arrived, setArrived] = useState(false)
  const next = (index + 1) % views.length
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(el.current!)
    return () => observer.disconnect()
  }, [])
  const el = useRef<HTMLElement>(null)
  useEffect(() => {
    const cover = el.current!.querySelector('img')!
    const curtain = document.getElementById('arrival')
    const finish = (event: AnimationEvent) => {
      if (event.target === curtain) curtain?.remove()
    }
    curtain?.addEventListener('animationend', finish)
    const reveal = () => {
      setArrived(true)
      curtain?.classList.add('arrived')
      curtain?.setAttribute('aria-hidden', 'true')
    }
    const timer = setTimeout(reveal, 2400)
    const loaded = () => {
      clearTimeout(timer)
      reveal()
    }
    void cover.decode().then(loaded, loaded)
    return () => {
      clearTimeout(timer)
      curtain?.removeEventListener('animationend', finish)
    }
  }, [])
  const start = useRef({ x: 0, y: 0 })
  useEffect(() => {
    if (!visible) return
    const scroll = () =>
      el.current?.style.setProperty('--shift', Math.min(window.scrollY, innerHeight) * 0.23 + 'px')
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [visible])
  return (
    <section
      id="residencia"
      className="new-hero"
      data-ready={arrived}
      data-playing={visible && arrived}
      ref={el}
      onTouchStart={(e) => (start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - start.current.x
        const dy = e.changedTouches[0].clientY - start.current.y
        if (Math.abs(dx) > Math.max(65, Math.abs(dy))) change((index + (dx > 0 ? 2 : 1)) % 3)
      }}
    >
      <div className="hero-pics">
        {views.map((v, i) => (
          <img
            key={v.name}
            alt={v.alt}
            fetchPriority={i === 0 ? 'high' : 'low'}
            aria-hidden={i !== index}
            className={index === i ? 'visible' : ''}
            src={v.photo}
            srcSet={v.photo.replace('.webp', '-920.webp') + ' 920w, ' + v.photo + ' 1672w'}
            sizes="100vw"
          />
        ))}
      </div>
      <div className="cover-story">
        <h1>
          <span>
            Casa{' '}
            <svg
              viewBox="0 0 200 42"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              aria-hidden
            >
              <path d="M0 29h200M88 29a21 21 0 0 1 42 0M94 29a15 15 0 0 1 30 0M76 34h60m-44 5h34" />
            </svg>
          </span>{' '}
          Bruma
        </h1>
        <p key={index}>{captions[index]}</p>
        <div className="cover-links">
          <a href="#galeria">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              aria-hidden
            >
              <path d="M12 1.8 21 7v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10" />
            </svg>
            Recorrido 3D
          </a>
          <a href="#construccion">
            Ver construcción <Arrow angle={90} />
          </a>
        </div>
      </div>
      <div className="cover-picker" role="group" aria-label="Vistas de Casa Bruma">
        <div className="sequence">
          <div className="current-view">
            <span>
              {num(index + 1)} / {num(views.length)}
            </span>
            <strong key={index}>{views[index].name}</strong>
          </div>
          <div className="frames">
            {views.map((v, i) => (
              <button
                aria-label={'Ver ' + v.name}
                aria-current={i === index ? 'true' : undefined}
                key={v.name}
                onClick={() => change(i)}
              >
                <img alt="" src={v.photo.replace('.webp', '-280.webp')} />
                {i === index && <i onAnimationEnd={() => change(next)} />}
              </button>
            ))}
          </div>
        </div>
        <div className="advance">
          <button
            aria-label="Vista anterior"
            onClick={() => change((index + views.length - 1) % views.length)}
          >
            <Arrow angle={180} />
          </button>
          <button aria-label="Vista siguiente" onClick={() => change(next)}>
            <Arrow />
          </button>
        </div>
      </div>
      <div className="property-strip">
        <div className="locale">
          <span>Punta Hermosa</span>
          <small>Lima, Perú</small>
        </div>
        <dl>
          {dimensions.map(([value, label, path]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 32 32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d={path} />
                </svg>
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="asking">
          <span>{price(home.price)}</span>
          <small>Venta · Precio referencial</small>
        </div>
        <button onClick={details}>
          Ver ficha <Arrow angle={-45} />
        </button>
      </div>
    </section>
  )
}
