// Which strings the code actually asks the dictionary for.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SKIP_DIRS = new Set(['locales', 'instr', 'node_modules'])

export function sourceFiles(dir = SRC, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) { if (!SKIP_DIRS.has(name)) sourceFiles(p, out) }
    else if (/\.(js|jsx)$/.test(name) && !name.endsWith('.test.js')) out.push(p)
  }
  return out
}

const STRING = /(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g

function blankComments(src) {
  const out = src.split('')
  const blank = (from, to) => { for (let i = from; i < to; i++) if (out[i] !== '\n') out[i] = ' ' }
  let q = null
  for (let i = 0; i < out.length; i++) {
    const c = out[i]
    if (q) {
      if (c === '\\') i++
      else if (c === q) q = null
      continue
    }
    if (c === "'" || c === '"' || c === '`') { q = c; continue }
    if (c === '/' && out[i + 1] === '/') {
      const end = src.indexOf('\n', i)
      const to = end < 0 ? out.length : end
      blank(i, to)
      i = to
      continue
    }
    if (c === '/' && out[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2)
      const to = end < 0 ? out.length : end + 2
      blank(i, to)
      i = to - 1
    }
  }
  return out.join('')
}

function translatableParts(arg) {
  let depth = 0, q = null, questAt = -1, colonAt = -1
  for (let i = 0; i < arg.length; i++) {
    const c = arg[i]
    if (q) {
      if (c === '\\') i++
      else if (c === q) q = null
      continue
    }
    if (c === "'" || c === '"' || c === '`') { q = c; continue }
    if (c === '(' || c === '[' || c === '{') depth++
    else if (c === ')' || c === ']' || c === '}') depth--
    else if (depth === 0 && c === '?' && questAt < 0 && arg[i + 1] !== '.') questAt = i
    else if (depth === 0 && c === ':' && questAt >= 0 && colonAt < 0) colonAt = i
  }
  if (questAt < 0 || colonAt < 0 || colonAt < questAt) return [arg]
  return [arg.slice(questAt + 1, colonAt), arg.slice(colonAt + 1)]
}

function firstArg(src, from) {
  let depth = 0, i = from
  for (; i < src.length; i++) {
    const c = src[i]
    if (c === '(' || c === '[' || c === '{') depth++
    else if (c === ')' || c === ']' || c === '}') { if (depth === 0) break; depth-- }
    else if (c === ',' && depth === 0) break
    else if (c === "'" || c === '"' || c === '`') {
      const q = c
      i++
      while (i < src.length && (src[i] !== q || src[i - 1] === '\\')) i++
    }
  }
  return src.slice(from, i)
}

export function usedKeys() {
  const keys = new Map()
  const dynamic = []
  for (const file of sourceFiles()) {
    const src = blankComments(readFileSync(file, 'utf8'))
    const at = relative(SRC, file).split(sep).join('/')
    for (const m of src.matchAll(/\bt\(/g)) {
      if (/function\s+$/.test(src.slice(Math.max(0, m.index - 20), m.index))) continue
      const arg = firstArg(src, m.index + 2)
      const found = translatableParts(arg)
        .flatMap(part => [...part.matchAll(STRING)].map(s => s[2].replace(/\\(['"`])/g, '$1')))
      const line = src.slice(0, m.index).split('\n').length
      if (!found.length) dynamic.push(at + ':' + line)
      for (const k of found) if (k.trim() && !keys.has(k)) keys.set(k, at + ':' + line)
    }
  }
  return { keys, dynamic }
}

