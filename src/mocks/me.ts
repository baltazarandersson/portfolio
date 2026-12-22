import type { Mood } from '@components/Field/moods'
import photo from '/public/images/me.webp'
import face from '/public/images/me-face.webp'

/** The first card of the home. `face` is the same photo, cut to the head, for its tab. */
const me: { mood: Mood; photo: ImageMetadata; face: ImageMetadata } = { mood: 'sea', photo, face }

export default me
