import type { TagKeys, TagType } from 'types/tags'

const reactIcon = '/images/icons/react.svg'
const tailwindIcon = '/images/icons/tailwind.svg'
const nextIcon = '/images/icons/next.svg'
const playwrightIcon = '/images/icons/playwright.svg'
const jestIcon = '/images/icons/jest.webp'
const typescriptIcon = '/images/icons/typescript.svg'
const astroIcon = '/images/icons/astro.svg'
const astroIconDark = '/images/icons/astro-dark.svg'
const gitIcon = '/images/icons/git.svg'
const nodeIcon = '/images/icons/nodejs.svg'
const nestjsIcon = '/images/icons/nestjs.svg'
const dockerIcon = '/images/icons/docker.svg'
const opencodeIcon = '/images/icons/opencode.svg'
const codexIcon = '/images/icons/codex.svg'
const claudeIcon = '/images/icons/claude.svg'
const pythonIcon = '/images/icons/python.svg'
const threeIcon = '/images/icons/threejs.svg'
const postgresqlIcon = '/images/icons/postgresql.svg'
const githubActionsIcon = '/images/icons/githubactions.svg'

const tags: Record<TagKeys, TagType> = {
	react: {
		title: 'React',
		icon: reactIcon
	},
	// the two share their mark, so it is drawn once and names both
	react_native: {
		title: 'React, React Native and Expo',
		icon: reactIcon
	},
	tailwind: {
		title: 'Tailwind.css',
		icon: tailwindIcon
	},
	next: {
		title: 'Next.js',
		icon: nextIcon,
		iconClass: 'dark:invert'
	},
	playwright: {
		title: 'Playwright',
		icon: playwrightIcon
	},
	jest: {
		title: 'Jest',
		icon: jestIcon
	},
	typescript: {
		title: 'TypeScript',
		icon: typescriptIcon
	},
	astro: {
		title: 'Astro',
		icon: astroIcon,
		iconDark: astroIconDark
	},
	git: {
		title: 'Git',
		icon: gitIcon
	},
	node: {
		title: 'Node.js',
		icon: nodeIcon
	},
	nestjs: {
		title: 'NestJS',
		icon: nestjsIcon
	},
	docker: {
		title: 'Docker',
		icon: dockerIcon
	},
	open_code: {
		title: 'OpenCode',
		icon: opencodeIcon,
		iconClass: 'dark:invert'
	},
	codex: {
		title: 'Codex',
		icon: codexIcon
	},
	claude_code: {
		title: 'Claude Code',
		icon: claudeIcon
	},
	python: {
		title: 'Python',
		icon: pythonIcon
	},
	three: {
		title: 'Three.js',
		icon: threeIcon,
		iconClass: 'dark:invert'
	},
	postgresql: {
		title: 'PostgreSQL',
		icon: postgresqlIcon
	},
	github_actions: {
		title: 'GitHub Actions',
		icon: githubActionsIcon
	}
}

export default tags
