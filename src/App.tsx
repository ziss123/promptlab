import { useState } from 'react'
import { useAccount } from 'wagmi'
import { toast } from 'sonner'
import { Header } from '@/components/Header'
import { HistorySheet } from '@/components/HistorySheet'
import { ImprovedPrompt } from '@/components/ImprovedPrompt'
import { Landing } from '@/components/Landing'
import { PromptEditor } from '@/components/PromptEditor'
import { ReceiptStatus } from '@/components/ReceiptStatus'
import { ResultPanel } from '@/components/ResultPanel'
import { RECEIPTS_ADDRESS } from '@/contracts/promptLabReceipts'
import { useHistory } from '@/hooks/useHistory'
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

  const reveal = (item: { prompt: string; result: EvaluationResult }) => {
    setResult(item.result)
    history.add(item.prompt, item.result)
    setPending(null)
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

  return (
    <div className="mx-auto min-h-dvh w-full max-w-7xl px-4 pb-24 pt-5 sm:px-6">
      <Header connected={isConnected} historyCount={history.items.length} onOpenHistory={() => setHistoryOpen(true)} />

      {!isConnected ? (
        <Landing />
      ) : (
      /* Wide screens: editor | build brief | analysis. Medium: editor on the left, brief and analysis stacked on the right. */
      <main className="mt-6 grid gap-4 lg:grid-cols-2 lg:items-start xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="lg:row-span-2 xl:row-span-1">
          <PromptEditor
            prompt={prompt}
            mode={mode}
            busy={busy}
            onPromptChange={setPrompt}
            onModeChange={setMode}
            onSubmit={() => void run()}
          />
        </div>

        <section aria-label="Build brief">
          <div className="glass-card rounded-3xl p-4 sm:p-5">
            {result ? (
              <ImprovedPrompt improved={result.improved} mode={result.mode} onUseAsPrompt={useAsPrompt} />
            ) : (
              <div className="flex min-h-40 flex-col justify-center rounded-2xl p-4 glass-inner">
                <h2 className="display text-base font-semibold">Build brief</h2>
                <p className="mt-1 text-sm text-pretty" style={{ color: 'var(--muted)' }}>
                  {pending ? 'Your brief is ready and unlocks after the receipt is confirmed' : 'Your improved prompt appears here after you evaluate'}
                </p>
              </div>
            )}
          </div>
        </section>

        <div>
          <ResultPanel result={result} busy={busy} locked={pending !== null} />
          <ReceiptStatus
            state={receipt.state}
            hash={receipt.hash}
            error={receipt.error}
            onRetry={() => pending && void attempt(pending)}
            onSkip={pending ? () => reveal(pending) : undefined}
          />
        </div>
      </main>
      )}

      <HistorySheet open={historyOpen} items={history.items} onClose={() => setHistoryOpen(false)} onSelect={openHistoryItem} onClear={history.clear} />
    </div>
  )
}
