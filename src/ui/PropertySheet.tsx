import { createPortal } from 'react-dom'
import { facts, price, type Listing } from '../core/listings'
import '../styles/sheet.css'
export function PropertySheet({ home }: { home: Listing }) {
  return createPortal(
    <article className="brochure" aria-hidden="true">
      <header>
        <img alt="" src="./litoral.svg" />
        Litoral<span>Inmobiliaria</span>
        <b>Casas en venta</b>
      </header>
      <figure>
        <img src={home.photo} alt="" />
        <figcaption>{home.district}, Lima</figcaption>
      </figure>
      <section>
        <div className="terms">
          <div>
            <small>En venta · {home.stage}</small>
            <h1>{home.name}</h1>
          </div>
          <div>
            <small>Precio referencial</small>
            <strong>{price(home.price)}</strong>
          </div>
        </div>
        <p>{home.text}</p>
        <dl>
          {facts(home).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <h2>Detalles de la propiedad</h2>
        <ul>
          {home.features.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
      </section>
      <footer>
        <img alt="" src="./litoral.svg" />
        Proyecto conceptual de Litoral. Precio y disponibilidad referenciales.
      </footer>
    </article>,
    document.body,
  )
}
