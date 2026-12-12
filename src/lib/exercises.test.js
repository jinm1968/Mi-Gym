import { describe, it, expect } from 'vitest'
import { EXDB, exName } from './exercises.js'
import { setLang } from './i18n.js'
import esDict from '../locales/es.js'

describe('Nombres de ejercicios en español', () => {
  it('traduce ejercicios clave al español', async () => {
    await setLang('es')
    const name = n => exName(EXDB.find(e => e.n === n))
    expect(name('barbell bench press')).toBe('Press de banca con barra')
    expect(name('barbell deadlift')).toBe('Peso muerto con barra')
    expect(name('dumbbell lateral raise')).toBe('Elevaciones laterales con mancuernas')
    expect(name('pull-up')).toBe('Dominada')
    expect(name('cable pulldown')).toBe('Jalón en polea')
  })

  it('tiene nombre en español para todos los ejercicios del catálogo', () => {
    const missing = EXDB.filter(ex => !esDict[ex.n])
    expect(missing.length).toBe(0)
  })

  it('acepta id o el objeto del ejercicio', () => {
    const bench = EXDB.find(e => e.n === 'barbell bench press')
    expect(exName(bench.id)).toBe('Press de banca con barra')
    expect(exName(bench)).toBe('Press de banca con barra')
  })

  it('usa el nombre propio en ejercicios personalizados', () => {
    const custom = { id: 'c123', n: 'Mi ejercicio personalizado', bp: 'chest' }
    expect(exName(custom)).toBe('Mi ejercicio personalizado')
    expect(exName('unknown_id_xyz')).toBe('unknown_id_xyz')
    expect(exName(null)).toBe('')
  })
})
