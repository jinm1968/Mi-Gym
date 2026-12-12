// Does every locale answer the strings the app actually asks for?
import { readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { usedKeys } from './i18n-keys.mjs'

export const SHIPPING = 'es'
const SUB_PACKS = new Set(['es-exercises'])

export const localesDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'locales')

export function localeTags(dir = localesDir) {
  return readdirSync(dir)
    .filter(f => f.endsWith('.js') && !SUB_PACKS.has(f.slice(0, -3)))
    .map(f => f.slice(0, -3))
    .sort()
}

export function placeholders(s) {
  return [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join(',')
}

export async function analyze() {
  const { keys, dynamic } = usedKeys()
  const demand = [...keys.keys()]

  const dicts = new Map()
  for (const tag of localeTags()) {
    const dict = (await import(pathToFileURL(join(localesDir, tag + '.js')).href)).default
    if (!dict || typeof dict !== 'object') throw new Error(`${tag}.js: no default-exported object`)
    dicts.set(tag, dict)
  }

  const problems = []
  const warnings = []
  const notes = []

  const peers = [...dicts.keys()].filter(t => t !== SHIPPING)
  const peerUnion = new Set()
  for (const t of peers) for (const k of Object.keys(dicts.get(t))) peerUnion.add(k)

  const rows = []
  for (const [tag, dict] of dicts) {
    const missing = demand.filter(k => !(k in dict))
    const drifted = demand.filter(k => k in dict && placeholders(dict[k]) !== placeholders(k))
    const nonStrings = demand.filter(k => k in dict && typeof dict[k] !== 'string')
    const untranslated = demand.filter(k => k in dict && String(dict[k]).trim() === k.trim())

    if (tag === SHIPPING) {
      for (const k of missing) problems.push(`es.js: no translation for ${JSON.stringify(k)}  (asked at ${keys.get(k)})`)
    } else if (missing.length) {
      warnings.push(`${tag}.js: ${missing.length}/${demand.length} keys fall back to English`)
    }
    for (const k of drifted) problems.push(`${tag}.js: placeholders differ for ${JSON.stringify(k)} → ${JSON.stringify(dict[k])}`)
    for (const k of nonStrings) problems.push(`${tag}.js: ${JSON.stringify(k)} is not a string`)
    if (tag !== SHIPPING) {
      const gap = [...peerUnion].filter(x => !(x in dict))
      if (gap.length) problems.push(`${tag}.js: ${gap.length} key(s) the other locales have, e.g. ${JSON.stringify(gap[0])}`)
    }
    if (untranslated.length) notes.push(`${tag}.js: ${untranslated.length} left in English (${untranslated.slice(0, 6).map(x => JSON.stringify(x)).join(', ')}${untranslated.length > 6 ? ', …' : ''})`)
    rows.push({ tag, keys: Object.keys(dict).length, covered: demand.length - missing.length, of: demand.length })
  }

  return { demand, dynamic, dicts, problems, warnings, notes, rows, peers }
}

