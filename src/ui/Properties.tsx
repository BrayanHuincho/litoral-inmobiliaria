import { PropertySheet } from './PropertySheet'
import { Choice } from './Choice'
import { useState } from 'react'
import { properties, price, facts, locationLink, type Listing, type Visit } from '../core/listings'
import { Arrow } from './Residence'
export function Heart({ on = false }: { on?: boolean }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill={on ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.55"
      aria-hidden
    >
      <path d="M12 21 3.4 12.5C-2.3 6.2 6.6-.7 12 5.7 17.4-.7 26.3 6.2 20.6 12.5Z" />
    </svg>
  )
}
type Saved = {
  saved: string[]
  save: Visit
}
export function Save({
  p,
  saved,
  save,
}: Saved & {
  p: Listing
}) {
  const on = saved.includes(p.slug)
  return (
    <button
      aria-pressed={on}
      className="heart"
      aria-label={(on ? 'Quitar de favoritos ' : 'Guardar ') + p.name}
      onClick={() => save(p)}
    >
      <Heart on={on} />
    </button>
  )
}
export function Catalog({
  saved,
  save,
  detail,
  only,
  favorites,
}: Saved & {
  detail: Visit
  only: boolean
  favorites: (v: boolean) => void
}) {
  const [table, compare] = useState(false)
  const [area, district] = useState('')
  const [beds, rooms] = useState(0)
  const [max, budget] = useState(0)
  const [sort, order] = useState('')
  const filtered = properties
    .filter(
      (p) =>
        (!area || area === p.district) &&
        (!max || p.price <= max) &&
        p.beds >= beds &&
        (!only || saved.includes(p.slug)),
    )
    .sort((a, b) =>
      sort === 'area'
        ? b.area - a.area
        : sort === 'asc'
          ? a.price - b.price
          : sort === 'desc'
            ? b.price - a.price
            : 0,
    )
  const reset = () => {
    district('')
    rooms(0)
    budget(0)
    order('')
    favorites(false)
    compare(false)
  }
  return (
    <section id="propiedades" className="block catalog">
      <div className="row">
        <h2>Casas de la costa</h2>
        <div className="row">
          <button className="favorite" aria-pressed={table} onClick={() => compare(!table)}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M3 4h7v16H3zm11 0h7v16h-7z" />
            </svg>
            {table ? 'Ver imágenes' : 'Comparar'}
          </button>
          <button className="favorite" aria-pressed={only} onClick={() => favorites(!only)}>
            <Heart on={only} /> Favoritos ({saved.length})
          </button>
        </div>
      </div>
      <div className="filters">
        <Choice
          label="Ubicación"
          value={area}
          change={district}
          options={[
            ['', 'Toda la costa sur'],
            ...properties.map((p) => [p.district, p.district] as const),
          ]}
        />
        <Choice
          label="Dormitorios"
          value={beds}
          change={rooms}
          options={[[0, 'Cualquiera'], ...[2, 3, 4].map((n) => [n, n + ' o más'] as const)]}
        />
        <Choice
          label="Presupuesto"
          value={max}
          change={budget}
          options={[
            [0, 'Sin límite'],
            ...[500000, 700000, 900000].map((n) => [n, 'Hasta ' + price(n)] as const),
          ]}
        />
        <Choice
          label="Ordenar por"
          value={sort}
          change={order}
          options={[
            ['', 'Recomendadas'],
            ['area', 'Mayor área'],
            ['asc', 'Menor precio'],
            ['desc', 'Mayor precio'],
          ]}
        />
        <button className="reset" onClick={reset}>
          <svg
            width="16"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden
          >
            <path d="M3 3v5h5M3 8a7 7 0 1 1 0 4" />
          </svg>
          Limpiar filtros
        </button>
      </div>
      {table && filtered.length > 0 ? (
        <div className="matrix">
          <table>
            <thead>
              <tr>
                <th>Residencia</th>
                {filtered.map((p) => (
                  <th key={p.slug}>
                    <button className="matrix-home" onClick={() => detail(p)}>
                      <img src={p.photo} alt="" />
                      {p.name}
                      <Arrow angle={-45} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                'Distrito',
                'Precio',
                'Precio por m²',
                ...facts(properties[0]).map(([label]) => label),
                'Etapa',
              ].map((row, i) => (
                <tr key={row}>
                  <th scope="row">{row}</th>
                  {filtered.map((p) => (
                    <td key={p.slug}>
                      {
                        [
                          p.district,
                          price(p.price),
                          price(Math.round(p.price / p.area)),
                          ...facts(p).map(([, v]) => v),
                          p.stage,
                        ][i]
                      }
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="listings">
          {filtered.map((p) => (
            <article key={p.slug}>
              <Save p={p} saved={saved} save={save} />
              <button className="view-house" onClick={() => detail(p)}>
                <div className="card-image">
                  <img loading="lazy" src={p.photo.replace('.webp', '-920.webp')} alt={p.name} />
                </div>
                <div className="row">
                  <span>{p.district}</span>
                  <strong>{price(p.price)}</strong>
                </div>
                <div className="row">
                  <h3>{p.name}</h3>
                </div>
                <p>
                  {p.area} m² · {p.beds} dormitorios · {p.baths} baños
                </p>
                <div className="listing-base">
                  <span>En venta · {p.stage}</span>
                  <span>
                    Ver ficha <Arrow />
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>
      )}
      {!filtered.length && (
        <div className="empty">
          <p>
            {only && !saved.length
              ? 'Guarda las casas que te interesen con el corazón.'
              : 'No hay residencias con estos filtros.'}
          </p>
          <button className="pill" onClick={reset}>
            Ver todas las casas
          </button>
        </div>
      )}
      <p className="note">
        Colección conceptual de Litoral. Precios, ubicaciones y etapas de entrega ilustrativos.
      </p>
    </section>
  )
}
export function Details({
  p,
  visit,
  save,
  saved,
  close,
}: Saved & {
  p: Listing
  visit: Visit
  close: () => void
}) {
  return (
    <article className="detail">
      <PropertySheet home={p} />
      <div className="property-photo">
        <img src={p.photo} alt={p.name} />
        <Save p={p} save={save} saved={saved} />
        <div className="photo-caption">
          {p.district}{' '}
          <a target="_blank" rel="noreferrer" href={locationLink(p)}>
            Ver mapa <Arrow angle={-45} />
          </a>
        </div>
      </div>
      <div className="info">
        <div className="status-line">En venta · {p.stage}</div>
        <h2>{p.name}</h2>
        <div className="detail-price">
          <strong>{price(p.price)}</strong> Precio referencial
        </div>
        <p>{p.text}</p>
        <dl>
          {facts(p).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <ul>
          {p.features.map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ul>
        <div className="row">
          <button className="pill" onClick={() => visit(p)}>
            Solicitar una visita <Arrow />
          </button>
          {p.slug === 'bruma' && (
            <a href="#planos" onClick={close}>
              Ver planos <Arrow angle={90} />
            </a>
          )}
          <a className="print" download href={'./fichas/' + p.slug + '.pdf'}>
            Descargar ficha PDF <Arrow angle={90} />
          </a>
        </div>
        <p className="note">Proyecto conceptual de Litoral. Disponibilidad referencial.</p>
      </div>
    </article>
  )
}
