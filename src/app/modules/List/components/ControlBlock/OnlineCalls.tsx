import { Box, Button, Popover, Typography } from '@mui/material'
import React, { useEffect, useRef, useState } from 'react'
import { request } from 'utils/request'

import { mountNotifications } from './notifications'

type Call = {
    id: number
    day: string
    created?: string | number
    starts: number
    minutes: number
    seat: number
    guests: number
    seatLimit?: number
    name: string
    phone: string
}

function receivedAt(created?: string | number) {
    const seconds = Number(created)
    if (!Number.isInteger(seconds) || seconds <= 0 || seconds >= 1e10) return ''
    const date = new Date(seconds * 1000)
    const timeZone = 'Asia/Yekaterinburg'
    const day = date.toLocaleDateString('ru-RU', { timeZone })
    const time = date.toLocaleTimeString('ru-RU', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false })
    return 'Заявка поступила ' + day + ' в ' + time
}

const clock = (t: number) => new Date(t * 60000).toISOString().slice(11, 16)

export function seatLabel(venue: string, seat: number, guests: number) {
    const range = (n: number) => n + (guests > 1 ? '–' + (n + guests - 1) : '')
    if (venue === 'hrzn') {
        if (seat === 29) return 'VIP «Сияние»'
        if (seat >= 31) return 'Б1 у окна · ' + range(seat - 30)
        if (seat >= 17) return 'Б2 · ' + range(seat)
    } else {
        if (seat === 29) return 'VIP · 16 + 17'
        if (seat >= 19) return 'Бар · ' + range(seat)
    }
    return 'Стол № ' + seat
}

export function OnlineCalls({ venue, refresh }: { venue: string; refresh: () => void }) {
    const buttonRef = useRef<HTMLButtonElement>(null)
    const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
    const [pushRoot, setPushRoot] = useState<HTMLDivElement | null>(null)
    useEffect(() => {
        if (pushRoot) return mountNotifications(pushRoot, request, () => setAnchor(buttonRef.current))
    }, [pushRoot])
    const [rows, setRows] = useState<Call[]>([])
    const [offline, setOffline] = useState(false)
    const [message, setMessage] = useState('')
    const [busy, setBusy] = useState(false)
    const reload = useRef<() => void>(() => undefined)
    const currentRefresh = useRef(refresh)
    currentRefresh.current = refresh
    const endpoint = 'tables/callbackqueue'
    useEffect(() => {
        let alive = true
        let loading = false
        let previous: number[] = []
        const load = async () => {
            if (document.hidden || loading || busy) return
            loading = true
            try {
                const result = await request(endpoint, { method: 'GET', timeout: 8500 })
                if (!alive) return
                if (!Array.isArray(result?.queue)) throw Error()
                const queue: Call[] = result.queue
                if (previous.some((id) => !queue.some((row) => row.id === id))) currentRefresh.current()
                previous = queue.map((row) => row.id)
                setRows(queue)
                setOffline(false)
            } catch {
                if (alive) setOffline(true)
            } finally {
                loading = false
            }
        }
        reload.current = load
        load()
        const timer = window.setInterval(load, 10000)
        document.addEventListener('visibilitychange', load)
        window.addEventListener('pageshow', load)
        return () => {
            alive = false
            clearInterval(timer)
            document.removeEventListener('visibilitychange', load)
            window.removeEventListener('pageshow', load)
        }
    }, [busy])

    async function decide(id: number, action: 'confirm' | 'reject') {
        if (busy || offline || (action === 'reject' && !window.confirm('Отклонить заявку № ' + id + '?'))) return
        setBusy(true)
        try {
            const result = await request(endpoint, { method: 'POST', data: { id: +id, action }, timeout: 12000 })
            if (!result?.decision) throw Error()
            setMessage(
                result.decision.state === 'confirmed'
                    ? 'Подтверждено · бронь № ' + result.decision.ids.join(', ')
                    : 'Заявка отклонена'
            )
            setRows((list) => list.filter((row) => row.id !== id))
            currentRefresh.current()
        } catch {
            setMessage('Решение не подтверждено. Проверьте расписание и список заявок.')
        } finally {
            setBusy(false)
        }
    }

    return (
        <>
            <Button
                ref={buttonRef}
                aria-haspopup="dialog"
                aria-expanded={!!anchor}
                onClick={(event) => {
                    setAnchor(event.currentTarget)
                    reload.current()
                }}
                sx={{
                    flexShrink: 0,
                    color: '#25362f',
                    bgcolor: rows.length || offline ? '#ffca66' : '#e6efec',
                    textTransform: 'none',
                    minHeight: 34,
                }}
            >
                <span aria-live="polite">
                    {offline ? 'Нет связи' : rows.length ? 'Звонок · ' + rows.length : 'Заявки · 0'}
                </span>
            </Button>
            <Popover
                keepMounted
                open={!!anchor}
                anchorEl={anchor}
                onClose={() => setAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <Box
                    role="dialog"
                    aria-label="Онлайн-заявки"
                    sx={{ p: 2, width: 360, maxWidth: 'calc(100vw - 32px)', boxSizing: 'border-box' }}
                >
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                        <strong>Нужен звонок</strong>
                        <Button onClick={() => setAnchor(null)}>Закрыть</Button>
                    </Box>
                    <div role="status">{offline ? 'Не удалось обновить заявки' : message}</div>
                    {!offline && !rows.length && 'Заявок на прозвон нет.'}
                    {!offline &&
                        rows.map((row) => {
                            const received = receivedAt(row.created)
                            const start = +row.starts
                            const end = start + +row.minutes
                            const day = new Date(Date.parse(row.day + 'T00:00Z') + start * 60000)
                            const exceeds = row.seatLimit != null && +row.guests > +row.seatLimit
                            return (
                                <Box key={row.id} sx={{ borderTop: '1px solid #ddd', py: 1, overflowWrap: 'anywhere' }}>
                                    <strong>
                                        {day.toLocaleDateString('ru-RU', { timeZone: 'UTC' })} · {clock(start)}–
                                        {clock(end)}
                                        {start < 1440 && end >= 1440 && ' (+1)'}
                                    </strong>
                                    {received && (
                                        <Typography component="div" variant="caption" color="text.secondary">
                                            {received}
                                        </Typography>
                                    )}
                                    <Typography>
                                        {seatLabel(venue, +row.seat, +row.guests)} · гостей {row.guests} · № {row.id}
                                    </Typography>
                                    <Typography>{row.name}</Typography>
                                    <a href={'tel:' + row.phone}>{row.phone}</a>
                                    {exceeds && (
                                        <Typography>
                                            Максимум гостей — {row.seatLimit}. Согласуйте другое место.
                                        </Typography>
                                    )}
                                    <Box display="flex" justifyContent="space-between" mt={1}>
                                        <Button
                                            disabled={busy || exceeds}
                                            variant="contained"
                                            onClick={() => decide(row.id, 'confirm')}
                                        >
                                            Подтвердить
                                        </Button>
                                        <Button disabled={busy} color="error" onClick={() => decide(row.id, 'reject')}>
                                            Отклонить
                                        </Button>
                                    </Box>
                                </Box>
                            )
                        })}
                    <div ref={setPushRoot} />
                </Box>
            </Popover>
        </>
    )
}
