import {seatLabel} from './OnlineCalls'
jest.mock('utils/request', () => ({request: jest.fn()}))
test.each([
 ['round', 10, 6, 'Стол № 10'],
 ['round', 19, 3, 'Бар · 19–21'],
 ['round', 29, 10, 'VIP · 16 + 17'],
 ['hrzn', 29, 12, 'VIP «Сияние»'],
 ['hrzn', 31, 2, 'Б1 у окна · 1–2'],
 ['hrzn', 17, 1, 'Б2 · 17'],
])('%s seat %i', (venue,n,g,expected) => expect(seatLabel(venue,n,g)).toBe(expected))
