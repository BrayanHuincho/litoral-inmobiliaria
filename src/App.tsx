import { useEditorialMotion } from './core/motion'
import { useState, useEffect, useRef, type ReactNode } from 'react'
import { Header, Residence, Brand, Pager, Arrow, views } from './ui/Residence'
import { Construction } from './scene/Construction'
import { Inquiry } from './ui/Inquiry'
import './styles/project.css'
import './styles/collection.css'
import './styles/editorial.css'
import './styles/coast.css'
import './styles/cover.css'
import { Plans, PlanViewer } from './ui/Plans'
import './styles/dialogs.css'
import { Catalog, Details } from './ui/Properties'
import { properties, type Listing } from './core/listings'
function Modal({
  close,
  children,
  label,
}: {
  close: () => void
  children: ReactNode
  label: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      className="window"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      aria-label={label}
    >
      <div className="sheet">
        <button className="close" onClick={close} aria-label="Cerrar">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <path d="M4 4l12 12M4 16 16 4" />
          </svg>
        </button>
        {children}
      </div>
    </dialog>
  )
}
export function App() {
  const [photo, show] = useState<number | null>(null)
  const [contact, set] = useState<Listing | null>(null)
  const [detail, open] = useState<Listing | null>(null)
  const [only, favorites] = useState(false)
  const [saved, store] = useState<string[]>(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('litoral.saved') || '[]')
      return properties.filter((p) => ids.includes(p.slug)).map((p) => p.slug)
    } catch {
      return []
    }
  })
  function save(p: Listing) {
    const next = saved.includes(p.slug) ? saved.filter((id) => id !== p.slug) : [...saved, p.slug]
    store(next)
    try {
      localStorage.setItem('litoral.saved', JSON.stringify(next))
    } catch {}
  }
  function seeFavorites() {
    favorites(true)
    document.getElementById('propiedades')?.scrollIntoView()
  }
  const [floor, select] = useState(0)
  const [room, focus] = useState(0)
  const [expanded, expand] = useState(false)
  const plan = {
    floor,
    room,
    focus,
    select: (index: number) => {
      select(index)
      focus(0)
    },
  }
  useEditorialMotion()
  const visit = (p: Listing = properties[0]) => {
    open(null)
    set(p)
  }
  useEffect(() => {
    if (photo === null) return
    function step(e: KeyboardEvent) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
        show((i) => ((i ?? 0) + (e.key === 'ArrowRight' ? 1 : 2)) % 3)
    }
    window.addEventListener('keydown', step)
    return () => window.removeEventListener('keydown', step)
  }, [photo])
  return (
    <main>
      <Header
        contact={() => visit()}
        saved={saved.length}
        favorites={seeFavorites}
        all={() => favorites(false)}
      />
      <Residence details={() => open(properties[0])} />
      <Construction gallery={() => show(1)} />
      <Plans {...plan} expand={() => expand(true)} />
      <Catalog only={only} favorites={favorites} detail={open} saved={saved} save={save} />
      <section id="nosotros" className="about block">
        <div className="coast" data-reveal>
          <h2>Vivir en la costa sur</h2>
          <p>
            Seleccionamos casas entre Punta Hermosa y Asia. Te ayudamos a comparar ubicaciones,
            revisar planos y coordinar una visita presencial o virtual.
          </p>
          <button className="pill" onClick={() => visit()}>
            Hablar con un asesor <Arrow angle={-45} />
          </button>
        </div>
        <div className="questions" data-reveal>
          <h3>Antes de tu visita</h3>
          {[
            [
              '¿Cómo puedo conocer una casa?',
              'Abre la ficha y solicita una visita. Elige una fecha y modalidad. La reserva queda pendiente de confirmación.',
            ],
            [
              '¿Dónde encuentro el precio y la disponibilidad?',
              'En Propiedades puedes ver el precio referencial y la etapa de cada casa. Solicita una cotización para consultar condiciones y forma de pago.',
            ],
            [
              '¿Puedo guardar los planos y las fichas?',
              'En Casa Bruma puedes descargar los planos de ambas plantas. En las tres propiedades, elige «Descargar ficha PDF» para guardar la información en una página.',
            ],
            [
              '¿Cómo comparo varias opciones?',
              'Marca las casas con el corazón. Abre Favoritos en este navegador para comparar sus áreas, precios y ambientes.',
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <footer className="shore-footer">
        <div className="farewell">
          <div>
            <h2>
              ¿Nos vemos <em>en la costa?</em>
            </h2>
            <button className="action" onClick={() => visit()}>
              Coordinar una visita <Arrow angle={-45} />
            </button>
          </div>
          <div className="footer-list">
            <h3>Residencias</h3>
            {properties.map((p) => (
              <button key={p.slug} onClick={() => open(p)}>
                {p.name}
                <Arrow angle={-45} />
              </button>
            ))}
          </div>
          <div className="footer-list">
            <h3>Casa Bruma</h3>
            <a href="#construccion">La construcción</a>
            <a href="#galeria">Recorrido interior</a>
            <a href="#planos">Planos por piso</a>
          </div>
        </div>
        <div className="signoff">
          <Brand />
          <span>© {new Date().getFullYear()} Litoral Inmobiliaria</span>
          <a href="#residencia">
            Volver arriba <Arrow angle={-90} />
          </a>
        </div>
      </footer>
      {expanded && (
        <Modal label="Plano ampliado" close={() => expand(false)}>
          <PlanViewer {...plan} />
        </Modal>
      )}
      {photo !== null && (
        <Modal label="Galería" close={() => show(null)}>
          <figure>
            <img src={views[photo].photo} alt={views[photo].alt} />
            <figcaption>
              {views[photo].name}
              <Pager index={photo} change={show} />
            </figcaption>
          </figure>
        </Modal>
      )}
      {detail && (
        <Modal label={detail.name} close={() => open(null)}>
          <Details p={detail} visit={visit} saved={saved} save={save} close={() => open(null)} />
        </Modal>
      )}
      {contact && (
        <Modal label="Contactar" close={() => set(null)}>
          <Inquiry initial={contact} />
        </Modal>
      )}
    </main>
  )
}
