export const actions = {
    created: ['Создали бронь', 'M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4 M9 15h6 M12 12v6'],
    seated: ['Гости сели', 'M4 12V6Q4 4 6 4H18Q20 4 20 6V12 M2 11h4v5h12v-5h4v8H2z M5 19v2 M19 19v2'],
    extended: ['Продлили стол', 'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9 M12 7v10 M7 12h10'],
    cancelled: ['Отменили', 'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9 M9 9l6 6 M15 9l-6 6'],
    moved: ['Пересадили', 'M3 8h17l-4-4 M21 16H4l4 4'],
    closed: ['Закрыли стол', 'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9 M7 12l4 4 6-7'],
    rescheduled: ['Изменили время', 'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9 M12 7v5l4 2'],
    request: ['Поступила заявка', 'M3 5h18v14H3z M3 6l9 7 9-7'],
    confirmed: ['Подтвердили бронь', 'M4 12l5 5L20 6'],
    missed: ['Не дозвонились', 'M5 3l4 5-2 2 7 7 2-2 5 4-2 2Q5 18 3 5z M15 3l6 6 M21 3l-6 6'],
    expired: ['Истекла без решения', 'M5 3h14 M5 21h14 M7 3v5l10 8v5 M17 3v5L7 16v5'],
    item: ['Изменили заказ', 'M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h4'],
    edit: ['Изменили бронь', 'M4 16L17 3l4 4L8 20H4z M14 6l4 4'],
}
const stamp = (t) => {
    const [h, m] = t.split(':').map(Number)
    return (h < 10 ? h + 24 : h) * 60 + m
}
export function describeEvent(e) {
    const text = e.text || ''
    const found = Array.from(
        text.matchAll(
            /(Стол №\d+|Бар · место \d+) · (\d\d\.\d\d) (\d\d:\d\d)–(\d\d:\d\d) · гостей (\d+) · (бронь|гости за столом|закрыт|удалено|опоздание)/g
        )
    )
    const types = []
    let details = text
    if (found.length) {
        const [, place, date, start, end, guests, status] = found[found.length - 1]
        const old = found.length > 1 ? found[0] : null
        const moved = old && old[1] !== place
        const cancelled = status === 'удалено' && status !== old?.[6]
        const closed = status === 'закрыт' && status !== old?.[6]
        const seated =
            status === 'гости за столом' && (old ? old[6] !== 'гости за столом' : text.startsWith('Создание'))
        const item = text.startsWith('Добавлена позиция') || text.startsWith('Удалена позиция')
        if (cancelled) types.push('cancelled')
        if (closed) types.push('closed')
        if (moved || text.startsWith('Пересадка')) types.push('moved')
        if (seated) types.push('seated')
        if (!closed && !cancelled && !moved && !seated && old) {
            if (old[2] === date && old[3] === start && stamp(end) > stamp(old[4])) types.push('extended')
            else if (old[2] !== date || old[3] !== start || old[4] !== end) types.push('rescheduled')
        }
        if (!types.length && text.startsWith('Создание')) types.push('created')
        if (item) types.push('item')
        const parts = [moved ? old[1] + ' → ' + place : place]
        if (item) parts.push(text.split(' · ')[0])
        if (types.includes('extended'))
            parts.push('до ' + old[4] + ' → до ' + end + ' (+' + (stamp(end) - stamp(old[4])) + ' мин)')
        else if (types.includes('rescheduled'))
            parts.push(old[2] + ' ' + old[3] + '–' + old[4] + ' → ' + date + ' ' + start + '–' + end)
        else parts.push(date + ' ' + start + '–' + end)
        parts.push('гостей ' + (old && old[5] !== guests ? old[5] + ' → ' : '') + guests)
        const extra = text.slice(found[found.length - 1].index + found[found.length - 1][0].length)
        details = parts.join(' · ') + extra
        if (text.startsWith('Пересадка с брони')) details += ' · ' + text.split(' · ')[0].replace('Пересадка ', '')
    } else {
        const key = {
            'Онлайн-заявка': 'request',
            Подтверждена: 'confirmed',
            Отклонена: 'cancelled',
            'Истекла без решения': 'expired',
            'Не дозвонились': 'missed',
        }[text.split(' · ')[0]]
        if (key) {
            types.push(key)
            details = text.split(' · ').slice(1).join(' · ')
        }
    }
    if (!types.length) types.push('edit')
    if (types[0] === 'edit' && !text.includes('→') && !text.includes('изменено поле')) details = text
    return { types, details }
}
export function historyView(root, container, source) {
    const select = document.createElement('select')
    select.id = 'historyAction'
    select.setAttribute('aria-label', 'Действие')
    select.add(new Option('Все действия', ''))
    for (const [key, [label]] of Object.entries(actions)) select.add(new Option(label, key))
    root.append(select)
    let rows = null
    function render() {
        if (!rows) return
        container.replaceChildren()
        container.scrollTop = 0
        for (const row of rows) {
            if (source.value && source.value !== row.source) continue
            if (select.value && !row.types.includes(select.value)) continue
            const key = select.value || row.types[0]
            const article = document.createElement('article')
            article.className = 'logEvent ' + key
            const title = document.createElement('strong')
            const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
            icon.setAttribute('viewBox', '0 0 24 24')
            icon.setAttribute('aria-hidden', 'true')
            const path = document.createElementNS(icon.namespaceURI, 'path')
            path.setAttribute('d', actions[key][1])
            icon.append(path)
            title.textContent = actions[key][0]
            const info = document.createElement('p')
            info.textContent = row.details
            const meta = document.createElement('small')
            meta.textContent = row.time + ' · ' + row.actor
            article.append(icon, title, info, meta)
            container.append(article)
        }
        if (!container.childElementCount) {
            const empty = document.createElement('article')
            empty.textContent = rows.length ? 'По этим фильтрам действий нет' : 'За этот день действий нет'
            container.append(empty)
        }
    }
    select.onchange = source.onchange = render
    return {
        reset() {
            select.value = ''
            source.value = ''
            rows = null
        },
        clear() {
            rows = null
        },
        set(data) {
            rows = data.map((e) => ({ ...e, ...describeEvent(e) }))
            render()
        },
    }
}
