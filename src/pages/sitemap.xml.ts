import { getPostAlternates, getPublishedPosts } from '@i18n/blog'
import { getLocaleAlternates } from '@i18n/utils'
import type { APIRoute } from 'astro'

/** The pages worth finding, each with its twin in the other language. */
export const GET: APIRoute = async ({ site }) => {
	const posts = await getPublishedPosts()
	const pages = [
		...['/', '/blog/'].map((path) => ({ twins: getLocaleAlternates(path), changed: undefined })),
		...(await Promise.all(
			posts
				.filter(({ data }) => data.language === 'en')
				.map(async (post) => ({
					twins: await getPostAlternates(post),
					changed: post.data.updatedAt ?? post.data.publishedAt
				}))
		))
	]
	const full = (path: string) => new URL(path, site).href
	const urls = pages.flatMap(({ twins, changed }) =>
		Object.values(twins).map(
			(path) =>
				`<url><loc>${full(path)}</loc>${changed ? `<lastmod>${changed.toISOString().slice(0, 10)}</lastmod>` : ''}${Object.entries(
					twins
				)
					.map(
						([lang, to]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${full(to)}"/>`
					)
					.join('')}</url>`
		)
	)
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`,
		{ headers: { 'Content-Type': 'application/xml' } }
	)
}
