export function isRoundJournal(place?: string) {
    if (place !== 'round') return false
    const host = window.location.hostname
    return (
        (process.env.REACT_APP_PROJECT_TYPE === 'personal' && host === 'round.broni.site') ||
        (process.env.REACT_APP_PROJECT_TYPE === 'corp' && host === 'hrzn.znaem.site')
    )
}
