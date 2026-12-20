import type { LocalizedText } from './index'

export type JobType = {
	position: string
	company: string
	from: number
	to: number | null
	description: string
	logo: ImageMetadata
}

/** A job with its text in both languages; `getJobs(lang)` picks one. */
export type JobMock = Omit<JobType, 'description'> & { description: LocalizedText }
