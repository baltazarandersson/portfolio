// cspell:ignore Montevideo
/** The time in Uruguay right now, as 17:05. */
export const clockThere = (language: string) =>
	new Intl.DateTimeFormat(language, {
		timeZone: 'America/Montevideo',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	}).format(new Date())
