/* eslint-env jest */
import { conflicts, matches } from './pending'

const row = { day: '2026-12-29', starts: 1410, minutes: 120, seat: 6, guests: 2 }
const booking = { date: row.day, tid: '40', start: { hour: 0, minute: 15 }, end: { hour: 1, minute: 45 } }
test('Ночь, соседнее время и другая дата', () => {
    expect(conflicts([row], { ...booking, start: { hour: 1, minute: 40 } })).toHaveLength(1)
    expect(conflicts([row], booking)).toHaveLength(1)
    expect(conflicts([row], { ...booking, start: { hour: 1, minute: 45 } })).toHaveLength(0)
    expect(conflicts([row], { ...booking, date: '2026-12-30' })).toHaveLength(0)
    expect(conflicts([row], { ...booking, tid: '41' })).toHaveLength(0)
})
test('VIP занимает только 16 и 17', () => {
    expect([49, 50, 51, 52, 53].filter((t) => matches({ ...row, seat: 29 }, t))).toEqual([50, 51])
})
test('Только пересекающиеся места за баром', () => {
    const bar = { ...row, seat: 21 }
    expect([1, 2, 3, 4, 5].filter((n) => matches(bar, 53, n, 2))).toEqual([2, 3, 4])
    expect(matches(bar, 52, 3, 2)).toBe(false)
})
