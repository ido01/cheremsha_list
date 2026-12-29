export function mountNotifications(root, api, openQueue) {
    const supported =
        window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
    const wrap = document.createElement('div')
    wrap.style.cssText = 'padding:8px 10px;border-top:1px solid #ddd;font:14px/1.35 Arial;overflow:auto;max-height:28vh'
    root.append(wrap)
    const buttons = document.createElement('div')
    buttons.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap'
    const msg = document.createElement('div')
    msg.setAttribute('role', 'status')
    wrap.append(buttons, msg)
    let alive = true,
        sub = null,
        working = false,
        enabled = false
    const reg = () =>
        window.location.hostname === 'hrzn.znaem.site'
            ? navigator.serviceWorker.register('/list/journal-notify.js', { scope: '/list/round' })
            : navigator.serviceWorker.register('/journal-notify.js', { scope: '/' })
    const post = async (action, subscription) => {
        const result = await api('tables/callbackqueue', {
            method: 'POST',
            roundBackground: action === 'pushRefresh',
            data: { action, subscription: subscription?.toJSON() },
            timeout: 10000,
        })
        if (!result?.push) throw Error()
        return result.push
    }
    function button(label, fn) {
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = label
        b.style.cssText =
            'padding:9px 12px;border:0;border-radius:10px;cursor:pointer;background:#e6efec;color:#183d34;font:inherit;min-height:40px'
        b.onclick = async () => {
            if (working) return
            working = true
            msg.textContent = 'Подключение…'
            try {
                await fn()
            } catch {
                msg.textContent =
                    Notification.permission === 'denied'
                        ? 'Разрешите уведомления в настройках сайта Chrome.'
                        : 'Нет подтверждения от сервера. Проверьте сеть и уведомления Chrome, затем повторите через минуту.'
            } finally {
                working = false
                render()
            }
        }
        buttons.append(b)
    }
    const sent = 'Тест поставлен в очередь. Сверните Chrome и подождите до минуты.'
    function render() {
        buttons.replaceChildren()
        if (!supported) {
            msg.textContent = 'В этом браузере нет поддержки push.'
            return
        }
        if (!enabled)
            button('Включить уведомления', async () => {
                if ((await Notification.requestPermission()) !== 'granted') throw Error()
                await reg()
                const manager = (await navigator.serviceWorker.ready).pushManager
                const { publicKey } = await post('pushKey')
                const bytes = Uint8Array.from(atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')), (c) =>
                    c.charCodeAt(0)
                )
                sub =
                    (await manager.getSubscription()) ||
                    (await manager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes }))
                enabled = (await post('pushOn', sub)).enabled
                msg.textContent = sent
            })
        if (enabled) {
            button('Проверить push', async () => {
                await post('pushTest', sub)
                msg.textContent = sent
            })
            button('Отключить', async () => {
                await post('pushOff', sub)
                enabled = false
                await sub.unsubscribe()
                sub = null
                msg.textContent = 'Уведомления отключены.'
            })
        }
    }
    function receive(e) {
        if (e.data === 'open-calls') openQueue()
    }
    if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', receive)
    if (location.hash === '#online-calls') {
        history.replaceState(history.state, '', location.pathname + location.search)
        openQueue()
    }
    async function init() {
        if (supported && Notification.permission === 'granted') {
            try {
                const registration = await reg()
                sub = await registration.pushManager.getSubscription()
                if (sub && alive) enabled = (await post('pushRefresh', sub)).enabled
            } catch {
                msg.textContent = 'Проверьте подключение уведомлений.'
            }
        }
        if (alive) render()
    }
    init()
    return () => {
        alive = false
        wrap.remove()
        if ('serviceWorker' in navigator) navigator.serviceWorker.removeEventListener('message', receive)
    }
}
