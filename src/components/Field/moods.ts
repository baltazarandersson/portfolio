/** The colors the background knows (field.ts), by the name a section asks for in `data-mood`. */
export const MOODS = ['base', 'medano', 'medianera', 'bitacora'] as const
export type Mood = (typeof MOODS)[number]
