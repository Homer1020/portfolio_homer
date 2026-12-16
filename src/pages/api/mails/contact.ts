import type { APIRoute } from "astro"
import { Resend } from "resend"
import { CONTACT_SUBJECTS } from "../../../data/contactSubjects"

type Errors = {
  fullname: string[]
  email: string[],
  subject: string[],
  message: string[],
}

export const POST: APIRoute = async ({ request }) => {
  const errors: Errors = {
    fullname: [],
    email: [],
    subject: [],
    message: [],
  } 
  try {
    const data = await request.formData()
    const fullname = data.get('fullname')
    const email = data.get('email')
    const subject = data.get('subject')
    const message = data.get('message')
    const captchaToken = data.get('cf-turnstile-response')
    
    if(!fullname) {
      errors.fullname.push('El nombre completo es requerido')
    }
    if(!email) {
      errors.email.push('El correo es requerido')
    }
    if(!subject) {
      errors.subject.push('El asunto es requerido')
    } else if(!CONTACT_SUBJECTS.includes(String(subject))) {
      errors.subject.push('El asunto no es válido')
    }
    if(!message) {
      errors.message.push('El mensaje es requerido')
    }
    const thereIsSomeError = Object.values(errors).some(arr => arr.length)
    if(thereIsSomeError) {
      return new Response(JSON.stringify({
        ok: false,
        errors,
        message: 'Error en el formulario'
      }), {
        status: 400
      })
    }
    // Captcha (Cloudflare Turnstile). Si no hay secret configurado se omite la verificación.
    const turnstileSecret = import.meta.env.TURNSTILE_SECRET_KEY
    if (turnstileSecret) {
      let captchaOk = false
      if (typeof captchaToken === 'string' && captchaToken) {
        const verifyBody = new URLSearchParams({ secret: turnstileSecret, response: captchaToken })
        const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
        if (ip) verifyBody.set('remoteip', ip)
        const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          body: verifyBody,
        })
        captchaOk = !!(await verifyRes.json()).success
      }
      if (!captchaOk) {
        return new Response(JSON.stringify({
          ok: false,
          message: 'Verifica el captcha e inténtalo de nuevo'
        }), {
          status: 400
        })
      }
    } else {
      console.warn('TURNSTILE_SECRET_KEY no configurado: captcha sin verificar')
    }

    const resend = new Resend(import.meta.env.RESEND_API_KEY)
    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: 'homermoncallo@gmail.com',
      subject: `${subject}`,
      html: `
        <b>Nombre completo</b>: ${fullname}
        <br>
        <b>Correo</b>: ${email}
        <br>
        <b>Asunto</b>: ${subject}
        <br>
        ${message}
      `
    })
  } catch(err) {
    return new Response(JSON.stringify({
      ok: false,
      message: 'Ocurrio un error'
    }), {
      status: 400
    })
  }
  return new Response(JSON.stringify({
    ok: true,
    message: 'Mensaje enviado con éxito'
  }))
}