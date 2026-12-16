import { db } from '../config/firebase'
import { collection, getDocs } from 'firebase/firestore'
import type { ProjectInterface } from '../types'
import { toMockup, resolveMockups, type MockupConfig } from './mockups'

/** Proyectos publicados ordenados por `order` (sin order → al final). */
export const getPublishedProjects = async (): Promise<ProjectInterface[]> => {
  const snap = await getDocs(collection(db, 'projects'))
  return (snap.docs.map((d) => ({ ...d.data(), slug: d.id })) as ProjectInterface[])
    .filter((p) => !p.draft)
    .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999))
}

export const getMockups = async (): Promise<MockupConfig[]> => {
  const snap = await getDocs(collection(db, 'mockups'))
  return resolveMockups(snap.docs.map((d) => toMockup(d.id, d.data())))
}
