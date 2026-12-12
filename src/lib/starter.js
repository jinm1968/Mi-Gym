// The Push/Pull/Legs starter plan. Shared by the "Load starter plan" action in Settings
// and by the demo build, which seeds a history on top of exactly these routines.
import { uid } from './format.js'
import { t } from './i18n.js'

const SPEC = [
  ['Push Day', 'barbell', [['0025', 4, 8], ['0047', 3, 10], ['0426', 3, 10], ['0334', 3, 12], ['0241', 3, 12], ['0251', 3, 10]]],
  ['Pull Day', 'pullup', [['2330', 4, 10], ['0027', 4, 8], ['1323', 3, 10], ['0031', 3, 10], ['0313', 3, 12]]],
  ['Leg Day', 'legs', [['0043', 4, 8], ['0085', 3, 10], ['0739', 3, 12], ['0585', 3, 12], ['0586', 3, 12], ['0605', 4, 15]]]
]

// The routine names, as the dictionary keys they are. lib/i18n.test.js checks them against the
// locales: they reach t() as a variable, so the static scan of t('…') literals never sees them.
export const STARTER_NAMES = SPEC.map(([name]) => name)

// Fresh routine objects (new ids) — [push, pull, legs]. The names go through t() here rather
// than in SPEC: they are stored in the user's state, so they take the language of whoever loads
// the plan, and an already-saved plan is never re-translated underneath its owner.
export const starterRoutines = () =>
  SPEC.map(([name, emoji, list]) => ({ id: uid(), name: t(name), emoji, ex: list.map(([id, sets, reps]) => ({ id, sets, reps, weight: 0 })) }))
