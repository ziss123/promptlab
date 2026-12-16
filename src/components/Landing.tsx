import { ConnectKitButton } from 'connectkit'
import { motion } from 'framer-motion'
import {
  ClipboardCopy,
  ExternalLink,
  Gauge,
  Hammer,
  ListChecks,
  PenLine,
  ReceiptText,
  Sparkles,
  Wallet,
  Wand2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Wallet, title: 'Connect your wallet', text: 'Use any browser wallet on Arc Testnet' },
  { icon: PenLine, title: 'Write your idea', text: 'Choose Any prompt or Build on Arc Studio' },
  { icon: Gauge, title: 'Get your score', text: 'See clarity specificity context and utility' },
  { icon: ClipboardCopy, title: 'Copy and build', text: 'Paste the brief into Arc Studio to build your app' },
]

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Gauge, title: 'Quality score', text: 'A clear number from 0 to 100 that shows how ready your prompt is' },
  { icon: ListChecks, title: 'Four part analysis', text: 'Clarity specificity context and utility with a note for each one' },
  { icon: Wand2, title: 'Improved prompt', text: 'A stronger version that keeps your idea and fills the gaps' },
  { icon: Hammer, title: 'Arc Studio build brief', text: 'A structured brief with network flows and constraints ready to paste' },
  { icon: ReceiptText, title: 'Receipt on Arc', text: 'Each evaluation can be recorded on Arc Testnet for a tiny gas fee' },
  { icon: Sparkles, title: 'Free for everyone', text: 'The evaluation costs nothing and history stays in your browser' },
]

const FAQ: { q: string; a: string }[] = [
  { q: 'Is it really free', a: 'Yes The evaluation costs nothing You only pay a tiny gas fee in USDC for the receipt on Arc Testnet' },
  { q: 'Do I need test USDC', a: 'A little for gas You can get it from the Circle faucet at faucet.circle.com' },
  { q: 'What is stored onchain', a: 'Only a hash of your prompt and the score When AI scoring is on your prompt text goes to our server and the AI provider only to be evaluated Your history stays in your browser' },
]

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
}

export function Landing() {
  return (
    <div className="space-y-16 pb-8 pt-10 sm:space-y-20 sm:pt-16">
      <section className="mx-auto max-w-3xl text-center">
        <motion.div {...fadeUp}>
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase"
            style={{ background: 'var(--surface-muted)', color: 'var(--muted)', letterSpacing: '0.08em' }}
          >
            <Sparkles className="size-3.5" /> Free for the community
          </span>
          <h1 className="display mt-5 text-balance text-4xl font-bold sm:text-6xl">Turn a rough idea into a build-ready prompt</h1>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-base sm:text-lg" style={{ color: 'var(--muted)' }}>
            Score your prompt and see what is missing then copy a stronger version ready for Arc Studio
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ConnectKitButton.Custom>
              {({ show }) => (
                <button onClick={show} className="btn-primary flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-8 text-sm font-semibold sm:w-auto">
                  <Wallet className="size-4" /> Connect wallet to start
                </button>
              )}
            </ConnectKitButton.Custom>
            <a
              href="https://studio.arc.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-8 text-sm font-semibold sm:w-auto"
            >
              Open Arc Studio <ExternalLink className="size-4" />
            </a>
          </div>
          <p className="mt-3 text-xs" style={{ color: 'var(--subtle)' }}>
            Works on Arc Testnet with test USDC
          </p>
        </motion.div>
      </section>

      <section aria-labelledby="how">
        <motion.div {...fadeUp}>
          <h2 id="how" className="display text-center text-2xl font-bold sm:text-3xl">
            How it works
          </h2>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="glass-card rounded-3xl p-5">
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-2xl" style={{ background: 'var(--accent)' }}>
                    <step.icon className="size-5" style={{ color: 'var(--accent-ink)' }} />
                  </div>
                  <span className="display text-3xl font-bold tabular-nums" style={{ color: 'rgba(255,255,255,0.16)' }}>
                    {index + 1}
                  </span>
                </div>
                <h3 className="display mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </motion.div>
      </section>

      <section aria-labelledby="get">
        <motion.div {...fadeUp}>
          <h2 id="get" className="display text-center text-2xl font-bold sm:text-3xl">
            What you get
          </h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="glass-inner flex gap-4 rounded-3xl p-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl" style={{ background: 'var(--surface-muted)' }}>
                  <feature.icon className="size-5" style={{ color: 'var(--accent)' }} />
                </div>
                <div>
                  <h3 className="display text-base font-semibold">{feature.title}</h3>
                  <p className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
                    {feature.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
      </section>

      <section aria-labelledby="faq" className="mx-auto max-w-3xl">
        <motion.div {...fadeUp}>
          <h2 id="faq" className="display text-center text-2xl font-bold sm:text-3xl">
            Good to know
          </h2>
          <dl className="mt-8 space-y-3">
            {FAQ.map((item) => (
              <div key={item.q} className="glass-card rounded-3xl p-5">
                <dt className="display text-base font-semibold">{item.q}</dt>
                <dd className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex justify-center">
            <ConnectKitButton.Custom>
              {({ show }) => (
                <button onClick={show} className="btn-primary flex min-h-12 items-center gap-2 rounded-full px-8 text-sm font-semibold">
                  <Wallet className="size-4" /> Connect wallet to start
                </button>
              )}
            </ConnectKitButton.Custom>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
