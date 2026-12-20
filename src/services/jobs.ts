import jobs from 'src/mocks/jobs'
import type { JobType } from 'types/jobs'
import type { Lang } from '@i18n/ui'

export const getJobs = (lang: Lang): JobType[] =>
	jobs.map((job) => ({ ...job, description: job.description[lang] }))
