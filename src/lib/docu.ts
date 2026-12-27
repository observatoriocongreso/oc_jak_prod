import { createClient } from '@supabase/supabase-js'

// Lectura desde dOCu, la base del Observatorio, por el esquema `analisis`: tiene las mismas tablas que usaba esta web.
// Solo en el servidor y con la clave pública de dOCu, que no puede escribir. Mientras las dos variables no estén
// configuradas en Vercel (se llaman igual que en web-datos-oc, para compartirlas), se sigue leyendo la base anterior con DATABASE_URL.
const url = process.env.NEXT_PUBLIC_DOCU_SUPABASE_URL
const clave = process.env.NEXT_PUBLIC_DOCU_SUPABASE_ANON_KEY

const PAGINA = 1000 // máximo de filas que entrega la API por consulta

/** Las cinco tablas de la web, o null si dOCu no está configurado. */
export async function leerDocu() {
  if (!url || !clave) return null
  const db = createClient(url, clave, {
    db: { schema: 'analisis' },
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // `orden` fija el orden de las filas, para que ninguna se repita ni falte entre una página y otra.
  // Los periodos van del más nuevo al más antiguo: quien no completó el suyo («2006 - 2009») no calza
  // con «2006 - 2010», y así la web toma ese partido y no uno anterior.
  async function todas(tabla: string, orden: string[]) {
    const filas: Record<string, unknown>[] = []
    for (let desde = 0; ; desde += PAGINA) {
      let consulta = db.from(tabla).select('*')
      for (const columna of orden) consulta = consulta.order(columna, { ascending: columna !== 'periodo' })
      const { data, error } = await consulta.range(desde, desde + PAGINA - 1)
      if (error) throw new Error(`${tabla}: ${error.message}`)
      filas.push(...data)
      if (data.length < PAGINA) return filas
    }
  }

  const [mociones, coautores, diputados, analisisIA, textosPdf] = await Promise.all([
    todas('mociones', ['parlamentario', 'n_boletin']),
    todas('coautores', ['parlamentario', 'n_boletin', 'diputado']),
    todas('dim_diputados', ['camara_id', 'periodo', 'diputado_normalizado', 'partido_politico_normalizado']),
    todas('analisis_ia', ['id_boletin']),
    todas('textos_pdf', ['n_boletin']),
  ])
  return { mociones, coautores, diputados, analisisIA, textosPdf }
}
