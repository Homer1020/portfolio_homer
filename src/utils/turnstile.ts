// Verifica un token de Cloudflare Turnstile. Si no hay secret configurado se omite la verificación.
export async function verifyTurnstile(token: unknown, ip?: string | null): Promise<boolean> {
  const secret = import.meta.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    console.warn('TURNSTILE_SECRET_KEY no configurado: captcha sin verificar')
    return true
  }
  if (typeof token !== 'string' || !token) return false

  const body = new URLSearchParams({ secret, response: token })
  if (ip) body.set('remoteip', ip)
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  })
  return !!(await res.json()).success
}

export const getClientIp = (request: Request) =>
  request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null
