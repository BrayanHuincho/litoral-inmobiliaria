import { Choice } from './Choice'
import { useState, type FormEvent } from 'react'
import { Arrow } from './Residence'
import { properties, type Listing } from '../core/listings'
export function Inquiry({ initial }: { initial: Listing }) {
  const [state, set] = useState('idle')
  const [tour, mode] = useState('Visita presencial')
  const [home, select] = useState(initial.name)
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' }).format(new Date())
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'pending') return
    const data = Object.fromEntries(new FormData(e.currentTarget))
    set('pending')
    try {
      const res = await fetch('./api/visitas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.status !== 201) throw Error()
      set('done')
    } catch {
      set('error')
    }
  }
  return (
    <div className="inquiry">
      <div className="visit-photo">
        <img src={properties.find((p) => p.name === home)?.photo} alt="" />
        <strong>{home}</strong>
      </div>
      <form onSubmit={send}>
        <h2>
          {state === 'done'
            ? 'Solicitud recibida'
            : tour === 'Cotización'
              ? 'Pide una cotización'
              : 'Agenda una visita'}
        </h2>
        {state === 'done' ? (
          <p role="status">
            Tu solicitud para {home} quedó registrada.{' '}
            {tour !== 'Cotización' && 'La fecha está pendiente de confirmación.'}
          </p>
        ) : (
          <>
            <div className="fields">
              <Choice
                name="property"
                label="Propiedad"
                value={home}
                change={select}
                options={properties.map((p) => [p.name, p.name] as const)}
              />
              <Choice
                name="interest"
                label="Me interesa"
                value={tour}
                change={mode}
                options={['Visita presencial', 'Visita virtual', 'Cotización'].map(
                  (v) => [v, v] as const,
                )}
              />
              <label>
                Nombre
                <input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={90} />
              </label>
              <label>
                Correo electrónico
                <input autoComplete="email" name="email" type="email" required maxLength={180} />
              </label>
              <label>
                Teléfono opcional
                <input type="tel" name="phone" autoComplete="tel" maxLength={26} />
              </label>
              {tour !== 'Cotización' && (
                <label>
                  Fecha preferida
                  <input name="visitDate" type="date" min={today} required />
                </label>
              )}
            </div>
            <p className="note">
              Proyecto de demostración. La solicitud se guarda localmente. Usa datos de ejemplo.
            </p>
            {state === 'error' && (
              <p role="alert">No se pudo registrar tu solicitud. Inténtalo de nuevo.</p>
            )}
            <button className="pill" disabled={state === 'pending'}>
              {state === 'pending' ? 'Enviando…' : 'Enviar solicitud'} <Arrow angle={-45} />
            </button>
          </>
        )}
      </form>
    </div>
  )
}
