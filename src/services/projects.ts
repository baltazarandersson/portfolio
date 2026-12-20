import projects from 'src/mocks/projects'
import { getTags } from './tags'
import type { LocalizedImage, ProjectType } from 'types/projects'
import type { Lang } from '@i18n/ui'

const inLang = (image: LocalizedImage, lang: Lang) => ('src' in image ? image : image[lang])

export async function getProjects(lang: Lang): Promise<ProjectType[]> {
	return projects.map(
		({
			id,
			tags,
			subject,
			description,
			detail,
			thumbnail,
			picture,
			deploy,
			title,
			repository
		}) => ({
			id,
			subject: subject[lang],
			title,
			repository,
			thumbnail: inLang(thumbnail, lang),
			picture: inLang(picture, lang),
			clip: `/clips/${id}-${lang}.mp4`,
			pictureClip: `/clips/${id}-detail-${lang}.mp4`,
			description: description[lang],
			detail: detail[lang],
			deploy: typeof deploy === 'string' ? deploy : deploy[lang],
			tags: getTags(tags)
		})
	)
}
