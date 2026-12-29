import { appendFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const folder = fileURLToPath(new URL('../var/', import.meta.url))
export function registerVisits(server) {
  server.middlewares.use('/api/visitas', async (req, res) => {
    const finish = (code) => {
      res.writeHead(code)
      res.end()
    }
    if (req.method !== 'POST') return finish(405)
    if (req.headers['content-type'] !== 'application/json') return finish(415)
    let body = ''
    try {
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 2048) return finish(413)
      }
      const { name, email, interest, property, phone, visitDate } = JSON.parse(body)
      if (
        typeof phone !== 'string' ||
        phone.length > 26 ||
        !['Visita presencial', 'Visita virtual', 'Cotización'].includes(interest) ||
        (interest !== 'Cotización' &&
          (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate) ||
            visitDate <
              new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' }).format(new Date()))) ||
        ![name, email, interest, property].every(
          (x) => typeof x === 'string' && x.trim() && x.length <= 180,
        ) ||
        !/^\S+@\S+$/.test(email)
      )
        return finish(400)
      await mkdir(folder, { recursive: true })
      await appendFile(
        folder + 'visitas.ndjson',
        JSON.stringify({ date: new Date(), name, email, interest, property, phone, visitDate }) +
          '\n',
      )
      finish(201)
    } catch (err) {
      finish(err instanceof SyntaxError ? 400 : 500)
    }
  })
}
