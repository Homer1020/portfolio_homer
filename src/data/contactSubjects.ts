export interface ContactSubjectGroup {
  label: string
  options: string[]
}

/** Asuntos del formulario de contacto (los usa el select y la validación del servidor). */
export const CONTACT_SUBJECT_GROUPS: ContactSubjectGroup[] = [
  {
    label: 'Servicios',
    options: [
      'Desarrollo web a medida',
      'Apps, SaaS y APIs',
      'E-commerce e integraciones',
      'Optimización y mantenimiento',
    ],
  },
  {
    label: 'Consultas',
    options: ['Cotización de proyecto', 'Duda o consulta', 'Colaboración / propuesta laboral', 'Otro'],
  },
]

export const CONTACT_SUBJECTS = CONTACT_SUBJECT_GROUPS.flatMap((g) => g.options)
