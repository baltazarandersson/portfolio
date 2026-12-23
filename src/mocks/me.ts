import type { Mood } from '@components/Field/moods'

/** The first card of the home. `face` is the same photo, cut to the head, for its tab. */
interface Me {
	mood: Mood
	photo: ImageMetadata
	face: ImageMetadata
}

// TODO: the card is ready and waits for my photo; without it the slideshow opens with the first product.
// Add public/images/me.webp (8:5, 1400×875 or more, the face away from the lower right corner, where the
// button is) and me-face.webp (square, the head only), import both here and use { mood: 'sea', photo, face }.
const me = undefined as Me | undefined

export default me
