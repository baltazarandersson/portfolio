import type { TagKeys, TagType } from './tags'
import type { LocalizedText } from './index'
import type { Lang } from '@i18n/ui'

export type LocalizedImage = ImageMetadata | Record<Lang, ImageMetadata>

export type ProjectWithKeysType = {
	/** Also names the colors the background takes while it is on screen. */
	id: string
	/** Two or three words for the hero's picker. */
	subject: LocalizedText
	/** The hero's picture: the first frame of `public/clips/<id>-<lang>.mp4`. */
	thumbnail: LocalizedImage
	/** The one below: the first frame of `public/clips/<id>-detail-<lang>.mp4`. */
	picture: LocalizedImage
	title: string
	description: LocalizedText
	/** Why it exists and what it took. */
	detail: LocalizedText
	repository: string
	deploy: string | LocalizedText
	tags: TagKeys[]
}

/** Resolved project (single language, tag objects) consumed by components. */
export interface ProjectType {
	id: string
	subject: string
	thumbnail: ImageMetadata
	picture: ImageMetadata
	clip: string
	pictureClip: string
	title: string
	description: string
	detail: string
	repository: string
	deploy: string
	tags: TagType[]
}
