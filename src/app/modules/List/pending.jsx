import React from 'react'
import { request } from 'utils/request'

export const PendingRows = React.createContext([])
const minute = (t) => (+t.hour + (+t.hour < 10 ? 24 : 0)) * 60 + +t.minute
const clock = (n) => new Date(n * 60000).toISOString().slice(11, 16)
export function matches(row, tid, chair, count) {
    const seat = +row.seat
    const table = +tid - 34
    if (seat === 29) return table === 16 || table === 17
    if (seat < 19) return seat === table
    return table === 19 && (!chair || (+chair < seat - 18 + +row.guests && seat - 18 < +chair + +count))
}
export function conflicts(rows, r) {
    const start = minute(r.start),
        end = minute(r.end)
    return rows.filter(
        (x) =>
            x.day === r.date &&
            matches(x, r.tid, r.start_table, r.guests) &&
            start < +x.starts + +x.minutes + 15 &&
            +x.starts < end + 15
    )
}
export async function checkPending(r) {
    if (!enabled || +r.tid < 35 || +r.tid > 53 || ['close', 'delete', 'late'].includes(r.status)) return true
    try {
        const data = await request('tables?place=round&pendingOnly=1&date=' + encodeURIComponent(r.date), {
            roundBackground: true,
            timeout: 5000,
        })
        if (!Array.isArray(data.pending)) throw Error()
        const hits = conflicts(data.pending, r)
        if (!hits.length) return true
        const lines = hits.map(
            (x) =>
                '№' +
                x.id +
                ' · ' +
                (+x.seat === 29
                    ? 'VIP 16 + 17'
                    : +x.seat >= 19
                    ? 'Бар №' + x.seat + (+x.guests > 1 ? '–' + (+x.seat + +x.guests - 1) : '')
                    : 'Стол №' + x.seat) +
                ' · ' +
                clock(+x.starts) +
                '–' +
                clock(+x.starts + +x.minutes)
        )
        return window.confirm(
            'На это место есть онлайн-заявка. Время совпадает или перерыв меньше 15 минут.\n' +
                lines.join('\n') +
                '\n\nПродолжить? Заявка останется в очереди.'
        )
    } catch {
        return window.confirm('Не удалось проверить онлайн-заявки. Продолжить без проверки?')
    }
}
export function PendingMarks({ tid, chair, width, height, date, places, compact }) {
    const rows = React.useContext(PendingRows)
    const marks = rows
        .filter((x) => x.day === date && matches(x, tid, chair, 1))
        .map((x) => {
            const label =
                'Ждёт подтверждения · №' + x.id + ' · ' + clock(+x.starts) + '–' + clock(+x.starts + +x.minutes)
            const step = (height - 8) / places
            return (
                <div
                    key={x.id}
                    aria-label={label}
                    style={{
                        position: 'absolute',
                        pointerEvents: 'none',
                        left: width * (1 + (+x.starts - 720) / 30) + 2,
                        width: width * (+x.minutes / 30) - 4,
                        top: compact ? 4 + (+x.seat - 19) * step : 5,
                        height: compact ? step * +x.guests : height - 10,
                        background: 'rgba(255,111,170,.34)',
                        border: '1px dashed #bb3975',
                        borderRadius: compact ? 2 : 8,
                        boxSizing: 'border-box',
                        overflow: 'clip',
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    {!compact && (
                        <span
                            style={{
                                position: 'sticky',
                                left: 45,
                                marginLeft: 5,
                                whiteSpace: 'nowrap',
                                fontSize: 13,
                                fontWeight: 600,
                                color: '#80204d',
                                background: '#ffebf3',
                                padding: '1px 5px',
                                borderRadius: 4,
                            }}
                        >
                            {label}
                        </span>
                    )}
                </div>
            )
        })
    return <>{marks}</>
}
let enabled = false
export function usePending(enabledHere, day) {
    const [rows, setRows] = React.useState([])
    React.useEffect(() => {
        if (!enabledHere || !day) return
        enabled = true
        let alive = true,
            ticket = 0
        async function load() {
            if (document.hidden) return
            const seq = ++ticket
            try {
                const data = await request('tables?place=round&pendingOnly=1&date=' + encodeURIComponent(day), {
                    roundBackground: true,
                    timeout: 6500,
                })
                if (alive && ticket === seq && Array.isArray(data.pending)) setRows(data.pending)
            } catch {
                /* Keep the last snapshot. Saving always checks the server. */
            }
        }
        load()
        const timer = setInterval(load, 15000)
        document.addEventListener('visibilitychange', load)
        window.addEventListener('round:pendingChange', load)
        return () => {
            alive = false
            enabled = false
            clearInterval(timer)
            document.removeEventListener('visibilitychange', load)
            window.removeEventListener('round:pendingChange', load)
        }
    }, [enabledHere, day])
    return enabledHere ? rows : []
}
