import {startOfDay} from '../startOfDay'

describe('startOfDay', () => {
  // Counted from noon: in some time zones a day has no midnight and starts at 01:00.
  it('gives the local start of every day from 2015 to 2030', () => {
    for (let d = new Date(2015, 0, 1, 12); d.getFullYear() < 2031; d.setDate(d.getDate() + 1)) {
      const day = new Date(d.getFullYear(), d.getMonth(), d.getDate())
      for (const hour of [0, 3, 12, 23]) {
        const time = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, 59)
        expect(startOfDay(time).getTime()).toBe(day.getTime())
      }
    }
  })

  it('leaves the date it was given alone', () => {
    const date = new Date(2026, 11, 27, 15, 30)
    startOfDay(date)
    expect(date.getHours()).toBe(15)
  })
})
