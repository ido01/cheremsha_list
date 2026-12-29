import { describeEvent } from './historyView'

const before = 'Стол №6 · 28.12 21:00–23:45 · гостей 2 · гости за столом'
const change = (after) => describeEvent({ text: 'Изменение · ' + before + ' → ' + after })

test('Продление после полуночи', () => {
    const event = change(before.replace('23:45', '00:15'))
    expect(event.types).toEqual(['extended'])
    expect(event.details).toContain('+30 мин')
})

test('Посадка, пересадка, закрытие и отмена', () => {
    expect(describeEvent({ text: 'Создание · ' + before }).types).toContain('seated')
    expect(change(before.replace('№6', '№7')).types).toContain('moved')
    expect(change(before.replace('гости за столом', 'закрыт')).types).toContain('closed')
    expect(change(before.replace('гости за столом', 'удалено')).types).toContain('cancelled')
})

test('Перенос и онлайн-заявки', () => {
    expect(change(before.replace('21:00', '21:15')).types).toContain('rescheduled')
    expect(describeEvent({ text: 'Не дозвонились · заявка №1' }).types).toContain('missed')
    expect(describeEvent({ text: 'Отклонена · заявка №2' }).types).toContain('cancelled')
})
