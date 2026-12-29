import { Choice } from '../ui/Choice'
import { end, stops, chapterAt, assembly, approach, visit, distance } from './route'
import { goTo } from '../core/motion'
import { useEffect, useRef, useState } from 'react'
import { Arrow, num } from '../ui/Residence'
import './construction.css'
const stages = [
  [
    'Del plano al mar',
    'La fachada se extiende 16 metros frente al Pacífico. Baja para ver cómo se levanta Casa Bruma, planta por planta.',
  ],
  ['Los cimientos', 'Una plataforma junto a la orilla sostiene la casa, la terraza y la piscina.'],
  [
    'La estructura',
    'Las vigas unen los pilares de acero. Sobre ellas se apoyan las losas del segundo piso.',
  ],
  [
    'El volumen',
    'En la segunda planta se distinguen los tres dormitorios, el pasillo y los baños.',
  ],
  [
    'La fachada',
    'El vidrio abre la vista al horizonte y los listones de madera filtran la luz de los dormitorios.',
  ],
  ['Casa Bruma', 'Piedra, madera y agua en dos plantas frente al Pacífico.'],
]
const last = stages.length - 1
export function Construction({ gallery }: { gallery: () => void }) {
  const [chapter, setChapter] = useState(-1)
  const inside = chapter >= 0
  const zone = useRef<HTMLElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const [step, set] = useState(0)
  const [failed, fallback] = useState(false)
  const [loaded, ready] = useState(false)
  const useStill = failed || !loaded
  const position = useRef(0)
  const orbit = useRef(0)
  const drag = useRef<number | null>(null)
  const refresh = useRef<() => void>(() => {})
  const go = (n: number) => {
    const section = zone.current!
    const height = section.firstElementChild!.clientHeight
    goTo(section.offsetTop + distance(n) * height)
  }
  useEffect(() => {
    const section = zone.current!
    let dispose: (() => void) | undefined,
      canceled = false,
      draw: (() => void) | undefined
    let currentStep = 0,
      currentChapter = -1
    let top = 0,
      panelHeight = 1
    function measure() {
      top = section.getBoundingClientRect().top + window.scrollY
      panelHeight = Math.max(1, section.firstElementChild!.clientHeight)
      move()
    }
    function move() {
      const offset = Math.max(0, (window.scrollY - top) / panelHeight)
      const next =
        offset <= assembly
          ? (5 * offset) / assembly
          : offset < assembly + approach
            ? 5 + (offset - assembly) / approach
            : 6 + end * Math.min(1, (offset - assembly - approach) / visit)
      if (position.current === next) return
      position.current = next
      if (next < 1 || section.style.getPropertyValue('--drawing') !== '0')
        section.style.setProperty(
          '--drawing',
          String(Math.min(1, Math.max(0, (0.73 - next) / 0.45))),
        )
      const stage = Math.min(5, Math.round(next))
      const stop = next > 5.47 ? chapterAt(next - 6) : -1
      if (stage !== currentStep) {
        currentStep = stage
        set(stage)
      }
      if (stop !== currentChapter) {
        currentChapter = stop
        setChapter(stop)
      }
      draw?.()
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        import('./villa')
          .then(({ mountVilla }) => {
            if (canceled) return
            const model = mountVilla(
              viewport.current!,
              () => position.current,
              () => orbit.current,
              () => {
                viewport.current?.parentElement?.style.removeProperty('--stage-ink')
                fallback(true)
              },
              () => {
                if (!canceled) ready(true)
              },
            )
            dispose = model.dispose
            draw = model.update
            refresh.current = draw
            move()
          })
          .catch(() => fallback(true))
      },
      { rootMargin: '180px 0px' },
    )
    observer.observe(section)
    const dimensions = new ResizeObserver(measure)
    dimensions.observe(section.firstElementChild!)
    dimensions.observe(document.querySelector('main')!)
    measure()
    window.addEventListener('scroll', move, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      canceled = true
      observer.disconnect()
      dimensions.disconnect()
      dispose?.()
      window.removeEventListener('scroll', move)
      window.removeEventListener('resize', measure)
    }
  }, [])
  return (
    <section
      ref={zone}
      id="construccion"
      className="journey"
      style={{ height: (1 + assembly + approach + visit) * 100 + 'svh' }}
    >
      <div className={'studio' + (inside ? ' visiting' : step === 0 ? ' sketch' : '')}>
        <div className="writing">
          {step === 0 && (
            <svg
              className="wave-mark"
              width="64"
              height="21"
              viewBox="0 0 64 21"
              stroke="currentColor"
              fill="none"
              aria-hidden
            >
              <path d="M1 6q8-6 16 0t16 0 15 0 15 0 M1 14q8-6 16 0t16 0 15 0 15 0" />
            </svg>
          )}
          <div aria-live="polite">
            <h2>{stages[step][0]}</h2>
            <p>{stages[step][1]}</p>
            {step === 0 ? (
              <button className="text-link" onClick={() => go(1)}>
                Ver los cimientos <Arrow angle={90} />
              </button>
            ) : step === last ? (
              <a className="text-link" href="#galeria">
                Entrar en la casa <Arrow angle={90} />
              </a>
            ) : null}
          </div>
        </div>
        <div
          className={failed ? 'model lost' : loaded ? 'model' : 'model pending'}
          ref={viewport}
          onPointerDown={(event) => {
            if (!step || useStill || inside) return
            drag.current = event.clientX
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            if (drag.current === null) return
            orbit.current += (drag.current - event.clientX) / 260
            drag.current = event.clientX
            refresh.current()
          }}
          onLostPointerCapture={() => (drag.current = null)}
        >
          {useStill && (
            <picture>
              {!inside && (
                <source
                  media="(max-aspect-ratio: 7/10)"
                  srcSet={'./maqueta-movil-' + step + '.webp'}
                />
              )}
              <img
                alt={inside ? stops[chapter][1] : stages[step][0]}
                src={inside ? './visita-' + chapter + '.webp' : './maqueta-' + step + '.webp'}
              />
            </picture>
          )}
        </div>
        {inside && (
          <div className="visit-caption">
            <div>
              <h2 key={chapter}>{stops[chapter][1]}</h2>
              <Choice
                label="Ir a un ambiente"
                value={chapter}
                options={stops.map(([, title], i) => [i, num(i + 1) + '　' + title] as const)}
                change={(i) => go(6 + stops[i][0])}
              />
            </div>
            <div className="visit-controls">
              <button className="text-link" onClick={gallery}>
                Fotos <Arrow angle={-45} />
              </button>
              <button
                aria-label="Ambiente anterior"
                className="ring"
                onClick={() => go(chapter ? 6 + stops[chapter - 1][0] : 5)}
              >
                <Arrow angle={180} />
              </button>
              <button
                aria-label={chapter === stops.length - 1 ? 'Ver planos' : 'Siguiente ambiente'}
                className="ring"
                onClick={() =>
                  chapter === stops.length - 1
                    ? document.getElementById('planos')?.scrollIntoView()
                    : go(6 + stops[chapter + 1][0])
                }
              >
                <Arrow />
              </button>
            </div>
          </div>
        )}
        <div className="stage-nav">
          <div className="stations">
            {stages.map(([name], index) => (
              <button
                key={name}
                aria-label={name}
                aria-current={step === index ? 'step' : undefined}
                onClick={() => go(index)}
              >
                <span>{num(index + 1)}</span>
                <b>{index === 0 ? 'El plano' : name}</b>
              </button>
            ))}
          </div>
          {!useStill && step > 0 && (
            <button
              className="orbit"
              onClick={() => {
                orbit.current++
                refresh.current()
              }}
            >
              Girar 90° ↻
            </button>
          )}
        </div>
      </div>
      <div
        id="galeria"
        style={{ position: 'absolute', top: distance(8) * 100 + 'svh', scrollMarginTop: '-76px' }}
      />
    </section>
  )
}
