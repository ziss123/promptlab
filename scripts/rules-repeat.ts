/**
 * Checks that evaluating a result again never grows or duplicates it.
 * Usage: bun run scripts/rules-repeat.ts
 */
import { evaluateWithRules } from '../server/rules'

const total = (r: ReturnType<typeof evaluateWithRules>) =>
  Math.round(Object.values(r.dimensions).reduce((sum, d) => sum + d.score, 0) / 4)

let text = 'Build a tip jar app where fans send USDC to a creator'
for (let pass = 1; pass <= 4; pass++) {
  const r = evaluateWithRules(text, 'arc-build')
  console.log(`arc-build pass ${pass}: score ${total(r)}, "Build:" x${(r.improved.match(/Build:/g) ?? []).length}, lines ${r.improved.split('\n').length}`)
  text = r.improved
}

let prompt = 'Buat aplikasi wallet di Arc dengan fitur keamanan yang kuat'
for (let pass = 1; pass <= 4; pass++) {
  const r = evaluateWithRules(prompt, 'prompt')
  const filler = /clearly named|should target|sections you want/.test(r.improved)
  console.log(`prompt pass ${pass}: score ${total(r)}, filler text: ${filler}, length ${r.improved.length}`)
  prompt = r.improved
}
