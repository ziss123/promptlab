import type { Dimension, DimensionScore, EvalMode } from '../src/lib/evaluation'

/** What an engine returns before the server shapes it per plan. */
export interface RawEvaluation {
  dimensions: Record<Dimension, DimensionScore>
  tips: string[]
  missing: string[]
  improved: string
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))
const count = (text: string, re: RegExp) => (text.match(re) ?? []).length

const VERB = /\b(create|build|make|write|design|generate|develop|explain|summari[sz]e|analy[sz]e|plan|list|compare|implement|draft|teach|translate|code)\b/i
const AUDIENCE = /\b(for (a |an |the )?(beginner|beginners|kids|students|developers|users|teams|creators|players|customers|gamers|community|investors|founders)|audience|target user|aimed at)\b/i
const PURPOSE = /\b(so that|in order to|because|to help|to let|goal|purpose|objective|that lets|that allows|which lets)\b/i
const PLATFORM = /\b(react|vue|python|javascript|typescript|web|browser|mobile|ios|android|unity|godot|solidity|usdc|arc|wallet|api|html|canvas|phaser|next\.?js)\b/i
const FORMAT = /\b(format|table|list|json|steps|bullet|markdown|code|outline|sections|paragraphs?|words|summary)\b/i
const CRITERIA = /\b(should|must|done when|success|acceptance|ensure|so that|at least|exactly|within)\b/i
const LIMITS = /\b(do not|don't|avoid|without|only|limit|under|no more than|never)\b/i
const ONCHAIN = /\b(usdc|wallet|onchain|on-chain|smart contract|arc testnet|transaction|escrow|faucet)\b/i

interface Domain {
  match: RegExp
  features: string
  audience: string
  platform: string
  flows: string
}

const DOMAINS: Domain[] = [
  {
    match: /\b(game|platformer|puzzle|arcade|quiz|raffle|lottery|trivia)\b/i,
    features: 'a playable core mechanic, a score or progress system, clear win and lose states, and three progressively challenging rounds',
    audience: 'casual players',
    platform: 'the web browser',
    flows: 'connect wallet, pay a small USDC entry, play one round, show the result, and pay the winner from the pot',
  },
  {
    match: /\b(escrow|marketplace|checkout|invoice|freelance|order|booking)\b/i,
    features: 'a clear order flow, status tracking, and a way to resolve disputes',
    audience: 'buyers and sellers',
    platform: 'the web browser',
    flows: 'buyer deposits USDC, seller delivers, buyer confirms to release funds, and a refund path if delivery fails',
  },
  {
    match: /\b(prediction|forecast|bet|betting|odds)\b/i,
    features: 'a list of markets, a way to stake on an outcome, a resolved state, and a claim step for winners',
    audience: 'traders and curious users',
    platform: 'the web browser',
    flows: 'connect wallet, pick a market, stake USDC on an outcome, wait for resolution, and claim winnings',
  },
  {
    match: /\b(bridge|crosschain|cross-chain|cctp)\b/i,
    features: 'a source and destination chain picker, an amount field, and a clear status for each step',
    audience: 'users who hold USDC on another chain',
    platform: 'the web browser',
    flows: 'connect wallet, choose chains and an amount, approve and bridge USDC, and show the status until it arrives',
  },
  {
    match: /\b(swap|exchange|eurc|forex|fx)\b/i,
    features: 'a token picker, an amount field, a rate preview, and a clear result state',
    audience: 'people who hold stablecoins',
    platform: 'the web browser',
    flows: 'connect wallet, choose USDC or EURC and an amount, preview the rate, swap, and show the status',
  },
  {
    match: /\b(profile|identity|portfolio page)\b/i,
    features: 'a public profile page, an editable bio, and a tip button for visitors',
    audience: 'creators and their visitors',
    platform: 'the web browser',
    flows: 'connect wallet, create a profile, share the public page, and let visitors send USDC tips',
  },
  {
    match: /\b(wallet app|balance)\b/i,
    features: 'a balance card, a send form with address validation, and a transaction history',
    audience: 'everyday users',
    platform: 'the web browser',
    flows: 'connect wallet, show the USDC balance, enter a recipient and amount, send USDC, and show the transaction status',
  },
  {
    match: /\b(tip|donat|crowdfund|payment|pay|send|subscription|pass|paywall)\b/i,
    features: 'preset amounts, a custom amount option, and a clear confirmation with a receipt',
    audience: 'creators and their supporters',
    platform: 'the web browser',
    flows: 'connect wallet, choose an amount, send USDC, and show the transaction status with an explorer link',
  },
  {
    match: /\b(nft|ticket|badge|collectible|membership)\b/i,
    features: 'a gallery of items, a clear mint or claim step, and an ownership view',
    audience: 'community members',
    platform: 'the web browser',
    flows: 'connect wallet, pay USDC to mint or claim, and show the items the wallet owns',
  },
  {
    match: /\b(website|landing|dashboard|portfolio|app|site|page)\b/i,
    features: 'a responsive layout, clear navigation, and the key pages with real content',
    audience: 'first-time visitors',
    platform: 'the web browser',
    flows: 'connect wallet, show the USDC balance, perform the main action, and show the transaction status',
  },
]

const FALLBACK: Domain = {
  match: /./,
  features: 'the specific parts, steps, or sections you want included',
  audience: 'a clearly named audience',
  platform: 'the tool or platform it should target',
  flows: 'connect wallet, show the USDC balance, perform the main action, and show the transaction status',
}

const pickDomain = (text: string) => DOMAINS.find((d) => d.match.test(text)) ?? FALLBACK

const stripEnd = (text: string) => text.trim().replace(/[\s.!?]+$/, '')

/** Labelled lines of a finished Arc Studio brief. */
const SECTION = /^\s*(build|network|key flows|include|constraints|deliver)\s*:/gim

/** Filler the scorer itself used to insert. It must never count as real content. */
const PLACEHOLDER = /a clearly named audience|the tool or platform it should target|the specific parts, steps, or sections you want included/gi

/** Boilerplate sentences the scorer appends. They earn no credit when the prompt is evaluated again. */
const BOILERPLATE =
  /present the result in clear, labelled sections\.?|it is done when every listed part works end to end\.?|do not add features beyond those described\.?|sajikan hasil dalam bagian yang jelas dan berlabel\.?|dianggap selesai jika setiap bagian yang disebut berfungsi dari awal sampai akhir\.?|jangan menambah fitur di luar yang dijelaskan\.?/gi

/** Square-bracket placeholders such as [feature] that the author never filled in. */
const BRACKETS = /\[[^\]\n]{2,}\]/g

const ID_WORDS = /\b(yang|untuk|dengan|dan|di|ke|dari|buat|bikin|aplikasi|saya|agar|supaya|tolong|bisa|harus|jangan|adalah|ini|itu)\b/gi
type Lang = 'en' | 'id'
const detectLang = (text: string): Lang => (count(text, ID_WORDS) >= 2 || /^\s*(buat|bikin|tolong)\b/i.test(text) ? 'id' : 'en')

type Key =
  | 'audience'
  | 'purpose'
  | 'platform'
  | 'features'
  | 'format'
  | 'criteria'
  | 'limits'
  | 'onchain'
  | 'placeholders'

const LABELS: Record<Lang, Record<Key, string>> = {
  en: {
    audience: 'Target audience',
    purpose: 'Purpose or goal',
    platform: 'Platform or technology',
    features: 'Specific features or details',
    format: 'Output format',
    criteria: 'Success criteria',
    limits: 'Constraints (what to avoid)',
    onchain: 'Onchain flow (USDC and wallet steps)',
    placeholders: 'Unfilled placeholders in square brackets',
  },
  id: {
    audience: 'Target pengguna',
    purpose: 'Tujuan',
    platform: 'Platform atau teknologi',
    features: 'Fitur atau detail yang spesifik',
    format: 'Format hasil',
    criteria: 'Kriteria selesai',
    limits: 'Batasan (yang harus dihindari)',
    onchain: 'Alur onchain (langkah USDC dan wallet)',
    placeholders: 'Placeholder dalam tanda kurung siku yang belum diisi',
  },
}

const TIPS: Record<Lang, Record<Key, string>> = {
  en: {
    audience: 'Say who this is for, such as beginners or casual players.',
    purpose: 'Explain why you need it with a phrase like "so that users can...".',
    platform: 'Name the platform or tools it should use.',
    features: 'List the concrete features you want, separated by commas.',
    format: 'Describe the shape of the answer, such as steps, a table, or code.',
    criteria: 'Add a "done when..." line so the result can be checked.',
    limits: 'State what to avoid, for example "do not add extra features".',
    onchain: 'Describe what happens with the wallet and USDC, step by step.',
    placeholders: 'Replace every [bracketed] item with a real choice before you evaluate.',
  },
  id: {
    audience: 'Sebutkan untuk siapa ini dibuat, misalnya pemula atau pemain santai.',
    purpose: 'Jelaskan alasannya dengan kalimat seperti "agar pengguna bisa...".',
    platform: 'Sebutkan platform atau alat yang harus dipakai.',
    features: 'Daftarkan fitur konkret yang Anda mau, dipisah dengan koma.',
    format: 'Jelaskan bentuk jawaban, misalnya langkah, tabel, atau kode.',
    criteria: 'Tambahkan kalimat "selesai jika..." agar hasilnya bisa diperiksa.',
    limits: 'Tulis yang harus dihindari, misalnya "jangan tambah fitur lain".',
    onchain: 'Jelaskan langkah wallet dan USDC secara berurutan.',
    placeholders: 'Ganti setiap isian [dalam kurung siku] dengan pilihan nyata sebelum dievaluasi.',
  },
}

const NOTES: Record<Lang, Record<Dimension, [string, string, string]>> = {
  en: {
    clarity: ['The goal is easy to understand.', 'The goal is stated, but the wording is short or crowded.', 'Start with a clear action word such as "Build" or "Write".'],
    specificity: ['Concrete details give the AI enough to work with.', 'Few concrete details. Name features, quantities, or examples.', 'Few concrete details. Name features, quantities, or examples.'],
    context: ['Audience, purpose, and platform are covered.', 'Little background. Add the audience, purpose, and platform.', 'Little background. Add the audience, purpose, and platform.'],
    utility: ['Output expectations and limits are defined.', 'Define the expected output and what counts as done.', 'Define the expected output and what counts as done.'],
  },
  id: {
    clarity: ['Tujuannya mudah dipahami.', 'Tujuan sudah disebut, tapi kalimatnya terlalu singkat atau padat.', 'Mulai dengan kata kerja yang jelas seperti "Buat" atau "Tulis".'],
    specificity: ['Detail konkret cukup bagi AI untuk bekerja.', 'Detail konkret masih sedikit. Sebutkan fitur, jumlah, atau contoh.', 'Detail konkret masih sedikit. Sebutkan fitur, jumlah, atau contoh.'],
    context: ['Target pengguna, tujuan, dan platform sudah ada.', 'Latar belakang masih sedikit. Tambahkan pengguna, tujuan, dan platform.', 'Latar belakang masih sedikit. Tambahkan pengguna, tujuan, dan platform.'],
    utility: ['Hasil yang diharapkan dan batasannya jelas.', 'Tentukan hasil yang diharapkan dan kapan dianggap selesai.', 'Tentukan hasil yang diharapkan dan kapan dianggap selesai.'],
  },
}

const SENTENCES = {
  en: {
    format: 'Present the result in clear, labelled sections.',
    criteria: 'It is done when every listed part works end to end.',
    limits: 'Do not add features beyond those described.',
  },
  id: {
    format: 'Sajikan hasil dalam bagian yang jelas dan berlabel.',
    criteria: 'Dianggap selesai jika setiap bagian yang disebut berfungsi dari awal sampai akhir.',
    limits: 'Jangan menambah fitur di luar yang dijelaskan.',
  },
} as const

export function evaluateWithRules(prompt: string, mode: EvalMode): RawEvaluation {
  const text = prompt.trim().replace(PLACEHOLDER, '').replace(BOILERPLATE, '').replace(/[ \t]{2,}/g, ' ').trim()
  const placeholders = count(text, BRACKETS)
  // Bracketed placeholders carry no information, so they are ignored when scoring.
  const scored = text.replace(BRACKETS, ' ')
  const lang = detectLang(scored)
  const alreadyBrief = mode === 'arc-build' && count(text, SECTION) >= 4
  const words = scored.split(/\s+/).filter(Boolean).length
  const domain = pickDomain(scored)

  const hasVerb = VERB.test(scored) || lang === 'id'
  const hasAudience = AUDIENCE.test(scored)
  const hasPurpose = PURPOSE.test(scored)
  const hasPlatform = PLATFORM.test(scored)
  const hasFormat = FORMAT.test(scored)
  const hasCriteria = CRITERIA.test(scored)
  const hasLimits = LIMITS.test(scored)
  const hasOnchain = ONCHAIN.test(scored)
  const listItems = count(scored, /,|;|\band\b|\bdan\b|\n-|\n\d\./g)
  const numbers = count(scored, /\b\d+\b/g)

  let clarity = clamp(25 + (hasVerb ? 25 : 0) + (words >= 6 && words <= 150 ? 20 : 0) + (words >= 4 ? 10 : 0) + (count(scored, /\b(and|dan)\b/gi) <= 3 ? 10 : 0) + (/[.!?]$/.test(scored) ? 5 : 0) - (words < 4 ? 15 : 0))
  let specificity = clamp(10 + Math.min(40, words * 1.6) + Math.min(20, listItems * 5) + Math.min(15, numbers * 7) + (hasCriteria ? 5 : 0))
  const context = clamp(15 + (hasAudience ? 28 : 0) + (hasPurpose ? 25 : 0) + (hasPlatform ? 22 : 0) + (words > 25 ? 10 : 0))
  const utility = clamp(20 + (hasFormat ? 20 : 0) + (hasCriteria ? 22 : 0) + (hasLimits ? 18 : 0) + (mode === 'arc-build' ? (hasOnchain ? 20 : -10) : 10))
  if (placeholders > 0) {
    clarity = Math.min(clarity, 40)
    specificity = Math.min(specificity, 40)
  }

  const gaps: Key[] = []
  if (placeholders > 0) gaps.push('placeholders')
  if (!hasAudience) gaps.push('audience')
  if (!hasPurpose) gaps.push('purpose')
  if (!hasPlatform) gaps.push('platform')
  if (listItems < 2) gaps.push('features')
  if (!hasFormat) gaps.push('format')
  if (!hasCriteria) gaps.push('criteria')
  if (!hasLimits) gaps.push('limits')
  if (mode === 'arc-build' && !hasOnchain) gaps.push('onchain')

  const level = (score: number, base: Dimension, extra = false): string => {
    const set = NOTES[lang][base]
    return score >= 70 ? set[0] : extra ? set[1] : set[2]
  }

  const idea = stripEnd(text)
  const known = domain !== FALLBACK && lang === 'en'
  const parts: string[] = []
  let improved: string

  if (alreadyBrief) {
    // Already a structured brief: keep it as is instead of wrapping it again.
    improved = text.replace(/^(\s*build\s*:\s*)+/i, 'Build: ')
  } else if (mode === 'arc-build') {
    const subject = idea.replace(/^(\s*build\s*:\s*)+/i, '').replace(/^(build|create|make|develop|write|buat|bikin)\s+(me\s+)?/i, '')
    parts.push(`Build: ${subject.charAt(0).toUpperCase()}${subject.slice(1)}.`)
    parts.push('Network: Arc Testnet only. USDC (6 decimals) is the payment token.')
    parts.push(`Key flows: ${domain.flows}.`)
    if (known) parts.push(`Include: ${domain.features}.`)
    parts.push('Constraints: use a connected browser wallet and the built-in faucet for test USDC. Keep the scope to what is described here.')
    parts.push('Deliver: implement it, run the relevant checks, open a live preview, and summarize what changed and how I can verify it. Do not deploy without my approval.')
    improved = parts.join('\n')
  } else {
    let sentence = idea
    if (listItems < 2 && known) sentence += `, featuring ${domain.features}`
    parts.push(`${sentence}.`)
    // Only add concrete guesses in English. Never insert filler text the user would have to replace.
    if (!hasAudience && known) parts.push(`Target audience: ${domain.audience}.`)
    if (!hasPlatform && known) parts.push(`Platform: ${domain.platform}.`)
    if (!hasFormat) parts.push(SENTENCES[lang].format)
    if (!hasCriteria) parts.push(SENTENCES[lang].criteria)
    if (!hasLimits) parts.push(SENTENCES[lang].limits)
    improved = parts.join(' ')
  }

  return {
    dimensions: {
      clarity: { score: clarity, note: placeholders > 0 ? LABELS[lang].placeholders : level(clarity, 'clarity', hasVerb) },
      specificity: { score: specificity, note: level(specificity, 'specificity') },
      context: { score: context, note: level(context, 'context') },
      utility: { score: utility, note: level(utility, 'utility') },
    },
    tips: gaps.slice(0, 3).map((k) => TIPS[lang][k]),
    missing: gaps.map((k) => LABELS[lang][k]),
    improved,
  }
}
