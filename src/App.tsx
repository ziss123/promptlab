import { useRef, useState } from 'react'
import { useAccount } from 'wagmi'
import { toast } from 'sonner'
import { Header } from '@/components/Header'
import { HistorySheet } from '@/components/HistorySheet'
import { ActivityCard } from '@/components/ActivityCard'
import { ImprovedCard } from '@/components/ImprovedCard'
import { Landing } from '@/components/Landing'
import { LinkAppSheet } from '@/components/LinkAppSheet'
import { PromptEditor } from '@/components/PromptEditor'
import { ReceiptStatus } from '@/components/ReceiptStatus'
import { ScorePanel } from '@/components/ScorePanel'
import { TemplatesCard } from '@/components/TemplatesCard'
import { TipsCard } from '@/components/TipsCard'
import { LINKS_ADDRESS } from '@/contracts/promptLabBuildLinks'
import { RECEIPTS_ADDRESS } from '@/contracts/promptLabReceipts'
import { useHistory } from '@/hooks/useHistory'
import { briefHash } from '@/hooks/useLinkApp'
import { useLinks } from '@/hooks/useLinks'
import { useReceipt } from '@/hooks/useReceipt'
import { api } from '@/lib/api'
import { describeError } from '@/lib/errors'
import { MAX_PROMPT_CHARS, type EvalMode, type EvaluationResult, type HistoryItem } from '@/lib/evaluation'

export default function App() {
  const history = useHistory()
  const { isConnected } = useAccount()
  const receipt = useReceipt()
  const canRecord = isConnected && RECEIPTS_ADDRESS !== null

  const [prompt, setPrompt] = useState('')
  const [mode, setMode] = useState<EvalMode>('arc-build')
  const [result, setResult] = useState<EvaluationResult | null>(null)
  /** An evaluation that is finished but hidden until its receipt is confirmed onchain. */
  const [pending, setPending] = useState<{ prompt: string; result: EvaluationResult } | null>(null)
  const [busy, setBusy] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [linkOpen, setLinkOpen] = useState(false)
  const links = useLinks()

  const resultsRef = useRef<HTMLDivElement>(null)

  const reveal = (item: { prompt: string; result: EvaluationResult }) => {
    setResult(item.result)
    history.add(item.prompt, item.result)
    setPending(null)
    // On a single column layout the result sits below the editor, so bring it into view.
    if (window.matchMedia('(max-width: 1023px)').matches) {
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
    }
  }

  /** Adds a labelled line for a missing item so the user can fill it in. */
  const addToPrompt = (item: string) => {
    const label = item.replace(/\s+/g, ' ').trim().slice(0, 80)
    setPrompt((current) => `${current.trimEnd()}\n${label}: `.slice(0, MAX_PROMPT_CHARS).trimStart())
    window.scrollTo({ top: 0, behavior: 'smooth' })
    document.getElementById('prompt')?.focus()
  }

  /** Asks the wallet for the receipt and reveals the result only after it is confirmed. */
  const attempt = async (item: { prompt: string; result: EvaluationResult }) => {
    const recorded = await receipt.send(item.prompt, item.result)
    if (recorded) reveal(item)
  }

  const run = async () => {
    setBusy(true)
    setResult(null)
    setPending(null)
    // Switch the wallet network while the score is computed so it does not add time later.
    if (canRecord) void receipt.prepare()
    try {
      const response = await api.evaluate(prompt, mode)
      const item = { prompt: prompt.trim(), result: response.result }
      if (canRecord) {
        setPending(item)
        setBusy(false)
        await attempt(item)
      } else {
        reveal(item)
      }
    } catch (error) {
      toast.error(describeError(error))
    } finally {
      setBusy(false)
    }
  }

  const useAsPrompt = (text: string) => {
    setPrompt(text.slice(0, MAX_PROMPT_CHARS))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openHistoryItem = (item: HistoryItem) => {
    setPrompt(item.prompt)
    setMode(item.result.mode)
    setPending(null)
    setResult(item.result)
  }

  const locked = pending !== null
  const briefLinks = result ? links.forHash(briefHash(result.improved)) : []

  return (
    <div className="min-h-dvh">
      <Header connected={isConnected} historyCount={history.items.length} onOpenHistory={() => setHistoryOpen(true)} />

      <div className="mx-auto w-full max-w-[1200px] px-4 pb-24 pt-5 sm:px-6">
      {!isConnected ? (
        <Landing />
      ) : (
        <>
        <p className="text-pretty text-sm" style={{ color: 'var(--muted)' }}>
          Check your prompt and get a clearer and more effective version for your next build
        </p>
        {/* Wide: editor | improved prompt | right rail, templates under the first two. Medium: two columns. Mobile: one column. */}
        <main className="mt-3 grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)_minmax(0,320px)]">
          <div className="grid xl:col-start-1 xl:row-start-1">
            <PromptEditor
              prompt={prompt}
              mode={mode}
              busy={busy}
              onPromptChange={setPrompt}
              onModeChange={setMode}
              onSubmit={() => void run()}
            />
          </div>

          <div ref={resultsRef} className="flex scroll-mt-20 flex-col gap-3 xl:col-start-2 xl:row-start-1">
            <ImprovedCard
              result={result}
              busy={busy}
              locked={locked}
              currentPrompt={prompt}
              onUseAsPrompt={useAsPrompt}
              onAddToPrompt={addToPrompt}
              onLinkApp={LINKS_ADDRESS ? () => setLinkOpen(true) : undefined}
              linkCount={briefLinks.length}
            />
            <ReceiptStatus
              state={receipt.state}
              hash={receipt.hash}
              error={receipt.error}
              onRetry={() => pending && void attempt(pending)}
              onSkip={pending ? () => reveal(pending) : undefined}
            />
          </div>

          <aside className="grid gap-3 md:grid-cols-2 lg:col-span-2 xl:col-span-1 xl:col-start-3 xl:row-span-2 xl:row-start-1 xl:grid-cols-1 xl:content-start">
            <ScorePanel result={result} locked={locked} />
            <ActivityCard items={history.items} onSelect={openHistoryItem} onViewAll={() => setHistoryOpen(true)} />
            <div className="md:col-span-2 xl:col-span-1">
              <TipsCard />
            </div>
          </aside>

          <div className="grid lg:col-span-2 xl:col-span-2 xl:col-start-1 xl:row-start-2">
            <TemplatesCard mode={mode} onPick={setPrompt} />
          </div>
        </main>
        </>
      )}
      </div>

      <LinkAppSheet open={linkOpen} onClose={() => setLinkOpen(false)} result={result} links={briefLinks} onLinked={links.add} />
      <HistorySheet open={historyOpen} items={history.items} onClose={() => setHistoryOpen(false)} onSelect={openHistoryItem} onClear={history.clear} />
    </div>
  )
}
