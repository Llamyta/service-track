import { describe, expect, it } from 'vitest'
import { listWorkshops, sortServicesByRecency, summarizeHistory } from './history.ts'
import type { ServiceRecord } from './types.ts'

function makeService(overrides: Partial<ServiceRecord>): ServiceRecord {
  return {
    id: 'service',
    vehicleId: 'hilux',
    date: '2026-10-15',
    km: 40000,
    costCents: 65000,
    workshop: 'Taller Rodríguez',
    taskIds: ['oil'],
    customTasks: [],
    ...overrides,
  }
}

describe('sortServicesByRecency', () => {
  it('lists the vehicle records from the most recent to the oldest', () => {
    const april = makeService({ id: 'april', date: '2026-04-15', km: 35000 })
    const october = makeService({ id: 'october', date: '2026-10-15', km: 40000 })
    const january = makeService({ id: 'january', date: '2026-01-10', km: 30000 })

    const sorted = sortServicesByRecency([april, october, january], 'hilux')

    expect(sorted.map((service) => service.id)).toEqual(['october', 'april', 'january'])
  })

  it('puts the higher km first when two records share the date', () => {
    const lower = makeService({ id: 'lower', km: 40000 })
    const higher = makeService({ id: 'higher', km: 40100 })

    expect(sortServicesByRecency([lower, higher], 'hilux').map((service) => service.id)).toEqual([
      'higher',
      'lower',
    ])
  })

  it('leaves out the records of other vehicles and does not change the list it receives', () => {
    const services = [
      makeService({ id: 'other', vehicleId: 'corolla', date: '2026-12-01' }),
      makeService({ id: 'mine' }),
    ]

    expect(sortServicesByRecency(services, 'hilux').map((service) => service.id)).toEqual([
      'mine',
    ])
    expect(services[0].id).toBe('other')
  })
})

describe('summarizeHistory', () => {
  it('adds up the cents of every visit and finds the last one', () => {
    const services = [
      makeService({ id: 'a', date: '2026-04-15', costCents: 35050 }),
      makeService({ id: 'b', date: '2026-10-15', costCents: 65000 }),
      makeService({ id: 'c', vehicleId: 'corolla', date: '2026-12-01', costCents: 99900 }),
    ]

    expect(summarizeHistory(services, 'hilux')).toEqual({
      totalCents: 100050,
      visitCount: 2,
      lastVisitDate: '2026-10-15',
    })
  })

  it('gives zero and no last visit when the vehicle has no records', () => {
    expect(summarizeHistory([], 'hilux')).toEqual({ totalCents: 0, visitCount: 0 })
  })
})

describe('listWorkshops', () => {
  it('lists each workshop once, ignoring upper and lower case', () => {
    const services = [
      makeService({ id: 'a', date: '2026-04-15', workshop: 'taller rodríguez' }),
      makeService({ id: 'b', date: '2026-10-15', workshop: 'Taller Rodríguez' }),
    ]

    expect(listWorkshops(services)).toEqual(['Taller Rodríguez'])
  })

  it('puts the most recently used first, across every vehicle', () => {
    const services = [
      makeService({ id: 'a', date: '2026-04-15', workshop: 'Llantería Central' }),
      makeService({ id: 'b', date: '2026-10-15', workshop: 'Taller Rodríguez' }),
      makeService({ id: 'c', vehicleId: 'corolla', date: '2026-12-01', workshop: 'Mecánica Sur' }),
    ]

    expect(listWorkshops(services)).toEqual([
      'Mecánica Sur',
      'Taller Rodríguez',
      'Llantería Central',
    ])
  })

  it('trims spaces and leaves out empty names', () => {
    const services = [
      makeService({ id: 'a', workshop: '  Taller Rodríguez ' }),
      makeService({ id: 'b', date: '2026-01-01', workshop: '   ' }),
    ]

    expect(listWorkshops(services)).toEqual(['Taller Rodríguez'])
  })

  it('is empty without records', () => {
    expect(listWorkshops([])).toEqual([])
  })
})
