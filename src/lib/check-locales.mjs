#!/usr/bin/env node
import { analyze } from './i18n-coverage.mjs'

const { demand, dynamic, dicts, problems, warnings, notes, rows } = await analyze()

for (const r of rows.sort((a, b) => a.tag.localeCompare(b.tag))) {
  console.log(`${r.tag.padEnd(4)} ${String(r.keys).padStart(5)} keys   ${r.covered}/${r.of} of what the code asks for`)
}

for (const w of warnings) console.log(`\nwarn  ${w}`)
for (const n of notes) console.log(`note  ${n}`)
if (dynamic.length) console.log(`\nnote  ${dynamic.length} t(...) calls take a variable, so they cannot be checked statically (exercise and muscle names: es covers them via locales/es-exercises.js)`)

if (problems.length) {
  for (const p of problems) console.error(`\nFAIL  ${p}`)
  console.error(`\n${problems.length} problem(s) across ${dicts.size} locales, ${demand.length} strings demanded by the code.`)
  process.exit(1)
}

console.log(`\n${dicts.size} locales, ${demand.length} strings demanded by the code — es covers all of them, placeholders intact.`)

