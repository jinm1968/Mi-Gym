import { describe, it, expect } from 'vitest'
import { readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LANGS, INSTR_LANGS, dateLocale, getLang, t } from './i18n.js'
import { EXDB } from './exercises-data.js'
import { DAYN, MONTHS, MONTHS_LONG } from './format.js'
import { MUSCLE_NAME } from './muscles.js'
import { POLICY_NAME, POLICY_DESC } from './progression.js'
import { STARTER_NAMES } from './starter.js'
import { analyze, localeTags } from './i18n-coverage.mjs'

// The i18n safety net. English source strings are the dictionary keys, so a key a locale does not
// carry is not an error anywhere — it is English in the middle of a Portuguese sentence, found by
// whoever reads it. npm test is where that has to fail instead.
//
// The rules live in scripts/i18n-coverage.mjs, which `node scripts/check-locales.mjs` also reads,
// so the two cannot drift into checking different things. Each problem it returns already names
// the key and the file:line that asks for it.

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const report = await analyze()

describe('locale coverage', () => {
  it('has no missing keys, placeholder drift or broken parity', () => {
    expect(report.problems).toEqual([])
  })

  it('names every exercise, body part, muscle and equipment in es', () => {
    const es = report.dicts.get('es')
    const names = new Set()
    for (const e of EXDB) { names.add(e.n); names.add(e.bp); names.add(e.tg); names.add(e.mg); names.add(e.eq) }
    // Secondary muscles reach t(s) straight from the dataset, one string per element.
    for (const e of EXDB) (e.sm || []).forEach(s => names.add(s))
    const missing = [...names].filter(n => !(n in es))
    expect(missing, `no es translation for ${missing.length}: ${missing.slice(0, 8).join(' | ')}`).toEqual([])
  })

  it('translates the label tables t() is handed as variables', () => {
    // Day and month names, muscle short names and progression policies are shown through t(x), so
    // the static scan cannot see them at all — they are not literals in a call. Each of these
    // tables is English text living in lib code, which makes it exactly the kind of string that
    // drifts out of sync with the dictionaries.
    const es = report.dicts.get('es')
    const labels = [...DAYN, ...MONTHS, ...MONTHS_LONG, ...Object.values(MUSCLE_NAME),
      ...Object.values(POLICY_NAME), ...Object.values(POLICY_DESC)]
    const missing = [...new Set(labels)].filter(l => !(l in es))
    expect(missing, `no es translation for: ${missing.join(' | ')}`).toEqual([])
  })

  it('names the starter plan routines in the shipping language', () => {
    // starter.js writes t(name) into the routines it hands the user, so these keys appear nowhere
    // as a literal and an untranslated one is saved into the plan permanently.
    const es = report.dicts.get('es')
    const missing = STARTER_NAMES.filter(k => !(k in es))
    const same = STARTER_NAMES.filter(k => es[k] === k)
    expect(missing, `es.js has no name for: ${missing.join(' | ')}`).toEqual([])
    expect(same, `starter plan still English: ${same.join(' | ')}`).toEqual([])
  })

  it('has a locale file for every language the settings offer', () => {
    expect(localeTags().sort()).toEqual(Object.keys(LANGS).filter(l => l !== 'en').sort())
  })

  it('has an instruction pack for every language that claims one', () => {
    const files = readdirSync(join(ROOT, 'src', 'instr')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3))
    // 'en' needs no file: the English steps ship inside the dataset itself (ex.st).
    expect(files.sort()).toEqual(INSTR_LANGS.filter(l => l !== 'en').sort())
  })

  it('has es instructions for every exercise in the dataset', async () => {
    // lib/instrFor falls back to the English steps silently, so a dataset re-sync that adds ids
    // leaves Portuguese users reading English instructions with nothing failing anywhere.
    const { default: pack } = await import('../instr/es.js')
    expect(Object.keys(pack).length).toBe(EXDB.length)
    const off = []
    for (const e of EXDB) {
      const steps = pack[e.id]
      if (!Array.isArray(steps) || steps.length !== (e.st || []).length) off.push(`${e.id} step count`)
      else steps.forEach((s, i) => { if (s === e.st[i]) off.push(`${e.id}[${i}] still English`) })
    }
    expect(off, `${off.length} wrong: ${off.slice(0, 5).join(' | ')}`).toEqual([])
  })
})

describe('the shipping language', () => {
  it('is es-ES before anything sets it', () => {
    expect(getLang()).toBe('es')
    expect(dateLocale()).toBe('es-ES')
  })

  it('renders a translated shell at first paint', () => {
    for (const key of ['Settings', 'Exercises', 'Stats']) expect(t(key), key + ' is still English').not.toBe(key)
  })

  it('fills positional arguments instead of leaving them on screen', () => {
    const out = t('{0} workouts', 3)
    expect(out).not.toContain('{0}')
    expect(out).toContain('3')
  })
})
