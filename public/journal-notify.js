const corporate = self.location.hostname === 'hrzn.znaem.site'
const journal = corporate ? '/list/round' : '/'

self.addEventListener('push', (event) => {
    const data = event.data.json()
    const venue = corporate || self.location.hostname === 'round.broni.site' ? 'Окружение' : 'HORIZON'
    event.waitUntil(
        self.registration.showNotification(venue + ' · ' + data.title, {
            body: data.body,
            tag: data.tag,
            renotify: true,
            data: { queue: !!data.queue },
        })
    )
})
self.addEventListener('notificationclick', (event) => {
    event.notification.close()
    event.waitUntil(
        (async () => {
            const queue = event.notification.data?.queue
            const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
            const client = windows.find((c) => new URL(c.url).pathname === journal)
            if (!client) return self.clients.openWindow(journal + (queue ? '#online-calls' : ''))
            await client.focus()
            if (queue) client.postMessage('open-calls')
        })()
    )
})
