import { historyView } from './historyView'
import { mountNotifications } from './notifications'

// Shadow DOM keeps journal controls isolated from the venue's global styles.
export function mountRoundCalls(dock, api, refresh) {
    const host = document.createElement('aside')
    if (window.location.hostname === 'hrzn.znaem.site') host.style.setProperty('--journal-top', '59px')
    dock.append(host)
    const dom = host.attachShadow({ mode: 'open' })
    dom.innerHTML = `<style>
 :host{display:block;font:14px/1.35 Arial,sans-serif;color:#252923}
 *{box-sizing:border-box}[hidden]{display:none!important}
 button,a{font:inherit;cursor:pointer;border:0;border-radius:10px;padding:10px 12px;color:#213d35;background:#edf2ed;text-decoration:none}
 button:hover,a:hover{filter:brightness(.93)}button:disabled{opacity:.55}
 #toggle{display:flex;align-items:center;justify-content:center;gap:7px;min-width:60px;height:34px;padding:0 12px;font-size:14px;font-weight:bold;background:#e6efec;white-space:nowrap;touch-action:manipulation}
 #toggle:before{content:"";width:16px;height:16px;background:currentColor;clip-path:polygon(5% 5%,32% 5%,41% 30%,28% 42%,41% 59%,58% 72%,70% 59%,95% 68%,95% 95%,75% 96%,54% 88%,31% 72%,12% 46%,4% 25%)}
 @media(max-width:600px){#toggle{padding:0 9px;font-size:15px}#toggle span{font-size:13px}#toggle{gap:5px;padding:0 7px}#toggle:before{display:none}}
 section{position:fixed;right:8px;top:var(--journal-top,39px);z-index:1190;display:flex;flex-direction:column;max-height:calc(100vh - 54px);max-height:calc(100dvh - 54px - env(safe-area-inset-bottom))}
 @media(max-width:480px){section{max-height:calc(100dvh - 124px)}}
 section main{max-height:none;min-height:0;overscroll-behavior:contain}
 header button{min-width:42px;min-height:40px;font-size:22px}
 footer button{min-height:44px}

 #toggle.alert{background:#ffca66;color:#36230c}
 section{background:white;border-radius:16px;width:min(378px,calc(100vw - 32px));box-shadow:0 8px 36px #0003;margin:0 0 8px;overflow:hidden;border:1px solid #d5dad4}
 header,footer{display:flex;align-items:center;justify-content:space-between;gap:6px}
 header{padding:10px 14px;font-size:17px}header button{padding:5px 12px}main{overflow:auto;max-height:calc(70dvh - 100px)}
 article{padding:14px;border-top:1px solid #e4e6df;overflow-wrap:anywhere}
 p{margin:4px 0}small{color:#706454}a{display:inline-block;font-size:16px;margin:6px 0 12px}footer button:first-child{background:#1b5949;color:white;font-weight:bold}
 footer button:last-child{background:#fff1ec;color:#912d16}#notice{padding:0 14px 8px;color:#80531a}
 #filter28{font:inherit;padding:8px;border:1px solid #ccd9d1;border-radius:8px;background:white;color:inherit}#histControls{display:flex;align-items:center;gap:6px;flex-wrap:wrap}section.isHistory{width:min(490px,calc(100vw - 24px))}#history{overflow:auto;min-height:0}#history article{padding:10px 14px}#history small{color:#17634f}#hist{font-size:14px;min-height:40px;padding:6px 10px;margin-left:auto}#histDate{font:inherit;max-width:100%;padding:6px;border:1px solid #ccd9d1;border-radius:8px}#histControls{padding:4px 14px 12px;font-size:13px}.retry{width:100%;margin-top:8px;min-height:44px;background:#fff3d8;color:#704304}.due{color:#ad4600;font-weight:bold}footer{flex-wrap:wrap}
 #toggle{position:relative;min-width:40px;width:42px;padding:0;border-radius:12px;background:#edf4f2;color:#175746}#toggle:before{display:none}#toggle span{position:absolute;right:-3px;top:-3px;border-radius:18px;min-width:18px;padding:2px 4px;background:#ba412b;color:white;font:700 12px Arial}section{width:min(418px,calc(100vw - 16px));max-height:calc(100dvh - 112px);box-shadow:0 12px 40px #18342a30}header{padding:9px 14px}header b{font-size:18px}article{padding:14px 16px}article b{font-size:16px}article p{margin:5px 0}article a{font-weight:bold;font-size:16px;margin:4px 0 10px;padding:9px 12px}footer{display:grid;grid-template-columns:1fr 1fr}footer button{padding:10px 6px}.retry{font-weight:bold}#notice:empty{display:none}#tabs{display:flex;padding:0 12px 10px;gap:6px;flex-wrap:wrap}#tabs button{flex:1;padding:8px;min-height:40px;font-size:13px;font-weight:bold}#tabs .on{color:white;background:#1b5949}#tabs #prefs{flex:0 0 40px;font-size:18px}#tele{min-height:0;overflow:auto;overscroll-behavior:contain}#tele small{display:block;padding:9px 14px}#tele audio{width:100%;margin-top:8px}#tele a{display:block;width:fit-content}#toast{position:fixed;top:48px;right:12px;max-width:calc(100vw - 24px);z-index:1400;background:#124c40;color:white;padding:13px 18px;font-weight:bold;border-radius:12px;box-shadow:0 6px 24px #0003;pointer-events:none}
 #tools{display:flex;align-items:center;gap:6px}#tools button{touch-action:manipulation;min-height:36px;border-radius:11px;display:flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}#tools #toggle{width:auto;padding:0 10px;color:#174e43;background:#e6efec}#tools #toggle.alert{background:#ffca66;color:#36230c}#tools #toggle span{position:static;background:transparent;color:inherit;font:inherit;min-width:0;padding:0}#tools #toggle:before{display:block}#bell{background:#edf4f2;color:#175746;width:38px;padding:0}#tools button[aria-expanded=true]{box-shadow:inset 0 0 0 2px #177661}#short{display:none}@media(max-width:600px){#tools{gap:3px}#tools #toggle{padding:0 7px;font-size:13px;gap:4px}#long{display:none}#short{display:inline}#tools #toggle:before{width:13px;height:13px}#bell{width:34px}}@media(max-width:360px){#tools #toggle:before{display:none}}#notifications>div{max-height:calc(100dvh - 155px)!important}
 #histControls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}#histControls input,#histControls select{border-radius:9px;padding:8px;min-width:0;width:100%;border:1px solid #d6e0db;background:#fff;color:#203a32;font:inherit;min-height:40px}#histDate{grid-column:1/-1}#history .logEvent{display:grid;grid-template-columns:34px 1fr;column-gap:10px;padding:13px 15px;align-items:center}#history .logEvent svg{grid-row:1/4;align-self:start;width:34px;height:34px;padding:7px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;color:#185845;background:#e6f4ee;border-radius:11px}#history .cancelled svg,#history .expired svg{color:#ae403e;background:#ffedeb}#history .moved svg,#history .extended svg,#history .rescheduled svg{color:#225994;background:#e8f1ff}#history .missed svg{color:#8f5712;background:#fff2dc}#history .logEvent p{margin:3px 0;color:#3d4844}#history .logEvent small{color:#53665f;font-size:12px}#history .logEvent strong{font-size:15px}</style><div id="toast" role="status" hidden></div><section hidden><header><b>Нужен звонок</b><button aria-label="Свернуть">×</button></header><nav id="tabs"><button id="requests" class="on">Заявки</button><button id="miss">Пропущенные</button><button id="all" hidden>Все</button><button id="prefs" aria-label="Настройки уведомлений">⚙</button></nav><div hidden id="tele"></div><div id="notice" role="status"></div><div id="histControls" hidden><input type="date" id="histDate" aria-label="Дата действий"><select id="filter28" aria-label="Источник"><option value="">Весь журнал</option><option value="manual">Действия в зале</option><option value="online">Онлайн-заявки</option></select></div><div id="history" hidden></div><main></main><div id="notifications" hidden></div></section><div id="tools"><button id="toggle" aria-live="polite"></button><button id="bell" title="Уведомления" aria-label="Уведомления"></button></div>`
    const $ = (s) => dom.querySelector(s),
        box = $('section'),
        toggle = $('#toggle'),
        main = $('main'),
        note = $('#notice')
    const hist = $('#history'),
        filter = $('#filter28'),
        dateInput = $('#histDate')
    const bell = $('#bell')
    let seq = 0
    const localTime = (t) => new Date(t * 1000).toISOString()
    const chel = (t) => localTime(+t + 18000).slice(11, 16)
    const logView = historyView($('#histControls'), hist, filter)
    async function showHistory(on) {
        const n = ++seq
        hist.hidden = $('#histControls').hidden = !on
        main.hidden = note.hidden = $('#tabs').hidden = on
        $('#notifications').hidden = true
        $('#tele').hidden = true
        $('header b').textContent = on ? 'История журнала' : 'Нужен звонок'
        box.classList.toggle('isHistory', on)
        if (!on) {
            view('requests')
            return
        }
        toggle.setAttribute('aria-expanded', 'false')
        bell.setAttribute('aria-expanded', 'false')
        if (!dateInput.value) dateInput.value = localTime(Date.now() / 1000 + 18000).slice(0, 10)
        hist.replaceChildren()
        add(hist, 'article', 'Загрузка…')
        try {
            logView.clear()
            const data = await api('tables/callbackqueue', {
                method: 'POST',
                data: { action: 'history', day: dateInput.value },
                timeout: 10000,
            })
            if (n !== seq) return
            if (!Array.isArray(data?.history)) throw Error()
            logView.set(data.history)
        } catch (e) {
            if (n === seq)
                hist.textContent = e.status === 403 ? 'Нет доступа к истории' : 'Не удалось загрузить историю'
        }
    }
    function openHistory() {
        stopAudio()
        logView.reset()
        dateInput.value = ''
        opened(true)
        showHistory(true)
    }
    window.addEventListener('round:history', openHistory)
    dateInput.onchange = () => showHistory(true)
    function opened(open) {
        if (!open) {
            showHistory(false)
            $('#toast').hidden = true
        }
        box.hidden = !open
        toggle.setAttribute('aria-expanded', String(open && mode !== 'prefs'))
        bell.setAttribute('aria-expanded', String(open && mode === 'prefs'))
    }
    function switchPanel(next) {
        if (!box.hidden && hist.hidden && mode === next) {
            opened(false)
            return
        }
        showHistory(false)
        view(next)
        opened(true)
    }
    toggle.setAttribute('aria-expanded', 'false')
    bell.setAttribute('aria-expanded', 'false')
    toggle.onclick = () => switchPanel('requests')
    bell.onclick = () => switchPanel('prefs')
    $('header button:last-child').onclick = () => opened(false)
    function outside(e) {
        if (!box.hidden && !e.composedPath().includes(host)) opened(false)
    }
    function escape(e) {
        if (!box.hidden && e.key === 'Escape') {
            const target = mode === 'prefs' ? bell : toggle
            opened(false)
            target.focus()
        }
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', escape)
    let lineRows = [],
        lineStamp = 0,
        mode = 'requests',
        readyCount = 0,
        offline = false,
        lineError = false,
        lineLoading = false,
        toastTimer,
        player = null
    const missed = () => lineRows.filter((x) => x.pending).length
    function toast(msg) {
        const el = $('#toast')
        el.textContent = msg
        el.hidden = false
        clearTimeout(toastTimer)
        toastTimer = setTimeout(() => (el.hidden = true), 3500)
    }
    function badge(label, count) {
        offline = count === '!'
        readyCount = Number(count) || 0
        paintBell()
    }
    function paintBell() {
        const m = missed()
        bell.innerHTML =
            '<svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 0 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8M10 20q2 3 4 0M12 2v1"/></svg>'
        toggle.replaceChildren()
        add(toggle, 'b', 'Онлайн-брони').id = 'long'
        add(toggle, 'b', 'Брони').id = 'short'
        add(toggle, 'span', offline ? '!' : String(readyCount))
        toggle.classList.toggle('alert', !!readyCount)
        toggle.title = offline ? 'Нет связи' : 'Онлайн-брони · к обработке ' + readyCount + ' · пропущенных ' + m
        toggle.setAttribute('aria-label', toggle.title)
        $('#miss').textContent = 'Пропущенные' + (m ? ' · ' + m : '')
        $('#requests').textContent = 'Заявки' + (readyCount ? ' · ' + readyCount : '')
    }
    function stopAudio() {
        if (player) {
            player.pause()
            player.removeAttribute('src')
            player.remove()
            player = null
        }
    }
    function openLine() {
        showHistory(false)
        opened(true)
        view('all')
        fetchLine()
    }
    function showLink(el) {
        const found = lineRows.filter((x) => x.refs?.length === 1 && String(x.refs[0]) === el.dataset.request)
        el.hidden = !found.length
        if (found.length)
            el.textContent =
                'АТС · ' +
                found.length +
                ' исх. · ' +
                chel(found[0].time) +
                (found[0].answered ? ' · был ответ' : ' · без ответа')
    }
    function view(next) {
        mode = next
        stopAudio()
        const isLine = next === 'all' || next === 'miss'
        $('#tabs').hidden = next === 'prefs'
        $('#all').hidden = !isLine
        $('#prefs').hidden = true
        for (const b of dom.querySelectorAll('#tabs button')) b.classList.toggle('on', b.id === next)
        $('#tele').hidden = !isLine
        main.hidden = note.hidden = next !== 'requests'
        $('#notifications').hidden = next !== 'prefs'
        $('header b').textContent = isLine ? 'Звонки · 7 дней' : next === 'prefs' ? 'Уведомления' : 'Онлайн-брони'
        if (isLine) paintLine()
        if (!box.hidden) opened(true)
    }
    for (const id of ['requests', 'miss', 'all', 'prefs']) $('#' + id).onclick = () => view(id)
    function paintLine() {
        const el = $('#tele')
        el.replaceChildren()
        add(
            el,
            'small',
            lineError || (lineStamp && Date.now() / 1000 - lineStamp > 300)
                ? 'Нет свежих данных Т2'
                : lineStamp
                ? 'Обновлено в ' + chel(lineStamp) + ' · Челябинск'
                : 'Загружаем звонки…'
        )
        const rows = lineRows.filter((x) => mode === 'all' || x.pending)
        if (!rows.length && lineStamp)
            add(
                el,
                'article',
                mode === 'all'
                    ? 'Т2 пока не передала звонков за этот период.'
                    : 'Нет пропущенных без ответа в журнале Т2.'
            )
        for (const r of rows) {
            const item = add(el, 'article', ''),
                dt = new Date((r.time + 18000) * 1000).toISOString()
            add(
                item,
                'b',
                dt.slice(8, 10) +
                    '.' +
                    dt.slice(5, 7) +
                    ' · ' +
                    chel(r.time) +
                    ' · ' +
                    (r.direction === 'in' ? (r.answered ? 'Входящий' : 'Пропущенный') : 'Исходящий')
            )
            const a = add(item, 'a', r.phone.replace(/^7(\d{3})(\d{3})(\d{2})(\d{2})$/, '+7 ($1) $2-$3-$4'))
            a.href = 'tel:+' + r.phone
            add(
                item,
                'p',
                r.pending
                    ? r.tried
                        ? 'Перезвонили в ' + chel(r.tried) + ' · без ответа'
                        : 'Нужно перезвонить'
                    : r.calledBackAt
                    ? 'Перезвонили · ' + chel(r.calledBackAt)
                    : r.answered
                    ? 'Разговор · ' + Math.floor(r.seconds / 60) + ' мин ' + (r.seconds % 60) + ' сек'
                    : r.direction === 'out'
                    ? 'Без ответа'
                    : 'Позже был разговор'
            )
            if (r.pending) {
                const done = add(item, 'button', '✓ Перезвонили')
                done.style.cssText = 'background:#195949;color:white;min-height:44px;margin-top:8px'
                done.onclick = async () => {
                    done.disabled = true
                    try {
                        const reply = await api('tables/callbackqueue', {
                            method: 'POST',
                            data: { action: 'calledBack', id: String(r.id) },
                            roundBackground: true,
                            timeout: 10000,
                        })
                        if (!alive) return
                        if (!Array.isArray(reply?.calls)) throw Error()
                        lineRevision++
                        lineRows = reply.calls
                        lineStamp = reply.ts
                        lineError = false
                        paintBell()
                        paintLine()
                        toast('Отмечено «Перезвонили»')
                    } catch {
                        done.disabled = false
                        toast('Не удалось сохранить отметку. Повторите ещё раз.')
                    }
                }
            }
            if (r.refs?.length)
                add(
                    item,
                    'p',
                    (r.refs.length === 1 ? 'По номеру заявки № ' : 'Возможные заявки № ') + r.refs.join(', ')
                )
            if (r.audio) {
                const btn = add(item, 'button', '▶ Прослушать')
                btn.onclick = async () => {
                    stopAudio()
                    btn.disabled = true
                    btn.textContent = 'Загрузка…'
                    try {
                        const data = await api('tables/callbackqueue', {
                            method: 'POST',
                            data: { action: 'listen', id: r.id },
                            timeout: 60000,
                        })
                        if (!data?.audio) throw Error()
                        if (!item.isConnected || box.hidden || $('#tele').hidden) return
                        stopAudio()
                        player = add(item, 'audio', '')
                        player.controls = true
                        player.src = 'data:audio/mpeg;base64,' + data.audio
                        player.play().catch(() => player?.focus())
                    } catch {
                        toast('Запись недоступна. Попробуйте позже.')
                    } finally {
                        btn.disabled = false
                        btn.textContent = '▶ Прослушать'
                    }
                }
            }
        }
    }
    let lineRevision = 0
    async function fetchLine() {
        const revisionAtStart = lineRevision
        if (document.hidden || lineLoading) return
        lineLoading = true
        try {
            const data = await api('tables/callbackqueue', {
                method: 'POST',
                data: { action: 'line' },
                roundBackground: true,
                timeout: 10000,
            })
            if (!alive) return
            if (revisionAtStart !== lineRevision) return
            if (!Array.isArray(data?.calls)) throw Error()
            lineStamp = data.ts
            lineRows = data.calls
            lineError = false
            paintBell()
            main.querySelectorAll('[data-request]').forEach(showLink)
        } catch {
            lineError = true
        } finally {
            lineLoading = false
            if (alive && !$('#tele').hidden && !player) paintLine()
        }
    }

    let alive = true,
        fetching = false,
        acting = false,
        last = '',
        known = new Set(),
        revision = 0
    function add(el, tag, text) {
        const item = document.createElement(tag)
        item.textContent = text
        el.append(item)
        return item
    }
    const clock = (t) => String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')
    async function decide(r, action) {
        if (acting) return
        if (
            action === 'reject' &&
            !window.confirm(
                (r.attempts >= 2 ? 'Две попытки без ответа. Аннулировать заявку № ' : 'Отклонить заявку № ') +
                    r.id +
                    ' и освободить место?'
            )
        )
            return
        acting = true
        revision++
        main.querySelectorAll('button').forEach((b) => (b.disabled = true))
        try {
            const out = await api('tables/callbackqueue', {
                method: 'POST',
                data: { id: +r.id, action },
                timeout: 12000,
            })
            if (!out?.decision) throw Error()
            if (out.decision.state === 'retry')
                toast('Напомним через ' + out.decision.minutes + ' мин · в ' + chel(out.decision.at))
            note.textContent =
                out.decision.state === 'unreached'
                    ? 'Две попытки без ответа. Аннулировать заявку № ' + r.id + '?'
                    : out.decision.state === 'retry'
                    ? 'Перезвонить в ' + chel(out.decision.at)
                    : out.decision.state === 'confirmed'
                    ? 'Подтверждено · бронь № ' + out.decision.ids.join(', ')
                    : 'Заявка № ' + r.id + ' отклонена'
            refresh()
        } catch (e) {
            note.textContent =
                e.status === 409 && action === 'retry'
                    ? 'Проверьте время посадки и статус повтора.'
                    : e.status === 409
                    ? 'Заявка уже обработана или место занято. Проверьте расписание.'
                    : 'Решение не подтверждено. Проверьте связь и список.'
        } finally {
            acting = false
            last = ''
            load()
        }
    }
    function render(rows) {
        const ready = rows.filter((r) => !r.waiting)
        const due = ready.some((r) => r.retryAt)
        rows = ready.concat(rows.filter((r) => r.waiting))
        const fresh = rows.some((r) => !known.has(r.id))
        known = new Set(rows.map((r) => r.id))
        toggle.hidden = false
        badge(
            ready.length && ready.every((r) => r.attempts >= 2)
                ? 'Решение'
                : ready.length
                ? 'Нужен звонок'
                : 'Онлайн-заявки',
            ready.length
        )
        if (fresh) {
            note.textContent = 'Новые заявки на бронирование'
        }
        if (last === JSON.stringify(rows)) return
        if (due) note.textContent = 'Пора перезвонить гостю'
        else if (note.textContent === 'Пора перезвонить гостю') note.textContent = ''
        last = JSON.stringify(rows)
        main.replaceChildren()
        if (!rows.length) add(main, 'article', 'Заявок на прозвон нет.')
        for (let r of rows) {
            const el = add(main, 'article', ''),
                n = +r.seat,
                g = +r.guests,
                a = +r.starts,
                b = a + +r.minutes
            const place =
                n === 29 ? 'VIP · 16 + 17' : n >= 19 ? 'Бар № ' + n + (g > 1 ? '–' + (n + g - 1) : '') : 'Стол № ' + n
            add(
                el,
                'b',
                (a >= 1440 ? new Date(Date.parse(r.day + 'T00:00Z') + 86400000).toISOString().slice(0, 10) : r.day)
                    .split('-')
                    .reverse()
                    .join('.') +
                    ' · ' +
                    clock(a) +
                    '–' +
                    clock(b) +
                    (a < 1440 && b >= 1440 ? ' (+1)' : '')
            )
            const stamp = Number(r.created)
            if (Number.isInteger(stamp) && stamp > 0 && stamp < 1e10) {
                const date = new Date(stamp * 1000),
                    timeZone = 'Asia/Yekaterinburg'
                const day = date.toLocaleDateString('ru-RU', { timeZone })
                const time = date.toLocaleTimeString('ru-RU', {
                    timeZone,
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                })
                add(add(el, 'div', ''), 'small', 'Заявка поступила ' + day + ' в ' + time)
            }
            add(el, 'p', place + ' · гостей ' + g + ' · № ' + r.id)
            if (r.attempts >= 2) add(el, 'p', '2 из 2 · Нет ответа. Аннулировать заявку?').className = 'due'
            else if (r.retryAt)
                add(
                    el,
                    'p',
                    r.waiting ? '1 из 2 · Перезвонить в ' + chel(r.retryAt) : 'Пора перезвонить · ' + chel(r.retryAt)
                ).className = 'due'
            add(el, 'p', r.name)
            const linked = add(el, 'p', '')
            linked.dataset.request = r.id
            showLink(linked)
            const phone = add(el, 'a', r.phone.replace(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/, '+7 ($1) $2-$3-$4'))
            phone.href = 'tel:' + r.phone
            const buttons = add(el, 'footer', '')
            if (g > r.seatLimit) {
                add(
                    el,
                    'b',
                    'Вместимость превышена. Максимум гостей — ' + r.seatLimit + '. Согласуйте другое место с гостем.'
                )
            } else add(buttons, 'button', 'Подтвердить').onclick = () => decide(r, 'confirm')
            add(buttons, 'button', r.attempts >= 2 ? 'Аннулировать' : 'Отклонить').onclick = () => decide(r, 'reject')
            if (!r.waiting && !(r.attempts >= 2)) {
                if (r.attempts === 1) {
                    const retry = add(el, 'button', 'Не дозвонились')
                    retry.className = 'retry'
                    retry.onclick = () => decide(r, 'missedAgain')
                } else if (r.canWait) {
                    const retry = add(el, 'button', 'Не дозвонились')
                    retry.className = 'retry'
                    retry.onclick = () => decide(r, 'retry')
                } else add(el, 'p', 'До посадки 10 минут или меньше. Перезвоните сейчас.').className = 'due'
            }
        }
    }
    async function load() {
        if (!alive || acting || fetching || document.hidden) return
        const ticket = revision
        fetching = true
        try {
            const data = await api('tables/callbackqueue', { method: 'GET', roundBackground: true, timeout: 8500 })
            if (!alive || ticket !== revision) return
            if (!Array.isArray(data?.queue)) throw Error()
            if (note.dataset.off) {
                note.textContent = ''
                delete note.dataset.off
            }
            if ([...known].some((id) => !data.queue.some((r) => r.id === id))) refresh()
            if (data.queue.length !== known.size || data.queue.some((r) => !known.has(r.id)))
                window.dispatchEvent(new Event('round:pendingChange'))
            render(data.queue)
        } catch {
            if (!alive || ticket !== revision) return
            last = ''
            main.replaceChildren()
            toggle.hidden = false
            badge('Нет связи', '!')
            note.textContent = 'Не удалось обновить заявки'
            note.dataset.off = '1'
        } finally {
            fetching = false
            if (ticket !== revision && !acting) load()
        }
    }
    window.addEventListener('round:line', openLine)
    fetchLine()
    const lineTimer = setInterval(fetchLine, 60000)
    const stopPush = mountNotifications($('#notifications'), api, () => {
        showHistory(false)
        opened(true)
    })
    badge('Онлайн-заявки', '…')
    load()
    const timer = setInterval(load, 10000)
    document.addEventListener('visibilitychange', load)
    window.addEventListener('pageshow', load)
    return () => {
        alive = false
        stopPush()
        seq++
        stopAudio()
        clearTimeout(toastTimer)
        clearInterval(lineTimer)
        window.removeEventListener('round:line', openLine)
        window.removeEventListener('round:history', openHistory)
        window.removeEventListener('pageshow', load)
        clearInterval(timer)
        document.removeEventListener('visibilitychange', load)
        document.removeEventListener('pointerdown', outside, true)
        document.removeEventListener('keydown', escape)
        host.remove()
    }
}
