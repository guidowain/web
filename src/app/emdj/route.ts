import { createDecipheriv, createHash, timingSafeEqual } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { NextRequest, NextResponse } from 'next/server'
import { createScopedToken, readScopedToken } from '@/lib/admin/auth'
import { ENTRADA } from './entrada'

// Página privada. El archivo está cifrado en el repo (que es público); la llave y la
// contraseña están en Vercel: EMDJ_LLAVE y EMDJ_PASSWORD.

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const COOKIE = 'emdj'
const DIAS = 30
const privado = { 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' }

type Archivo = { cuerpo: ArrayBuffer; etag: string }
let archivo: Promise<Archivo> | null = null

// data/emdj/presentacion.bin = iv (12) + sello (16) + html en gzip, cifrado con AES-256-GCM
async function abre(): Promise<Archivo> {
  const llave = Buffer.from(process.env.EMDJ_LLAVE || '', 'base64')
  if (llave.length !== 32) throw new Error('Falta EMDJ_LLAVE')
  const b = await readFile(path.join(process.cwd(), 'data/emdj/presentacion.bin'))
  const d = createDecipheriv('aes-256-gcm', llave, b.subarray(0, 12))
  d.setAuthTag(b.subarray(12, 28))
  const claro = Buffer.concat([d.update(b.subarray(28)), d.final()])
  const cuerpo = new Uint8Array(claro).buffer as ArrayBuffer
  return { cuerpo, etag: `"${createHash('sha256').update(b).digest('hex').slice(0, 20)}"` }
}

function trae() {
  if (!archivo) {
    archivo = abre().catch((e) => {
      archivo = null
      throw e
    })
  }
  return archivo
}

export async function GET(request: NextRequest) {
  if (!(await readScopedToken(request.cookies.get(COOKIE)?.value, 'emdj'))) {
    return new Response(ENTRADA, {
      headers: { ...privado, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' },
    })
  }

  const { cuerpo, etag } = await trae()
  const headers = { ...privado, 'Cache-Control': 'private, no-cache', Vary: 'Cookie', ETag: etag }
  if (request.headers.get('if-none-match')?.replace(/^W\//, '') === etag) {
    return new Response(null, { status: 304, headers })
  }
  // va comprimido: descomprimido pasa el máximo de 4,5 MB por respuesta de Vercel
  return new Response(cuerpo, {
    headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8', 'Content-Encoding': 'gzip' },
  })
}

// 20 intentos fallidos cada 10 minutos por conexión
const fallos = new Map<string, { n: number; hasta: number }>()

const resumen = (s: string) => createHash('sha256').update(s).digest()

export async function POST(request: NextRequest) {
  const quien = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local'
  const ahora = Date.now()
  const f = fallos.get(quien)
  if (f && f.hasta > ahora && f.n >= 20) return NextResponse.json({ ok: false }, { status: 429, headers: privado })

  const buena = process.env.EMDJ_PASSWORD
  if (!buena) return NextResponse.json({ ok: false }, { status: 500, headers: privado })

  const { clave } = (await request.json().catch(() => ({}))) as { clave?: unknown }
  const probada = typeof clave === 'string' ? clave.trim().toUpperCase() : ''
  if (!timingSafeEqual(resumen(probada), resumen(buena.trim().toUpperCase()))) {
    if (fallos.size > 5000) fallos.clear()
    fallos.set(quien, f && f.hasta > ahora ? { ...f, n: f.n + 1 } : { n: 1, hasta: ahora + 600_000 })
    await new Promise((r) => setTimeout(r, 350))
    return NextResponse.json({ ok: false }, { status: 401, headers: privado })
  }

  fallos.delete(quien)
  const respuesta = NextResponse.json({ ok: true }, { headers: privado })
  respuesta.cookies.set(COOKIE, await createScopedToken('emdj', DIAS * 864e5), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: DIAS * 86400,
    path: '/emdj',
  })
  return respuesta
}
