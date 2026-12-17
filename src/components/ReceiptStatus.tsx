import { Check, ExternalLink, Loader2, ReceiptText } from 'lucide-react'
import { ARC_CHAIN_ID } from '@/contracts/promptLabReceipts'
import type { ReceiptState } from '@/hooks/useReceipt'
import { describeError } from '@/lib/errors'
import { buildTxExplorerUrl } from '@/onchain-facts'

interface ReceiptStatusProps {
  state: ReceiptState
  hash?: `0x${string}`
  error: unknown
  onRetry: () => void
  /** Reveals the result without a receipt. Offered only after a rejection or failure. */
  onSkip?: () => void
}

/** Shows the real state of the receipt transaction. Never simulated. */
export function ReceiptStatus({ state, hash, error, onRetry, onSkip }: ReceiptStatusProps) {
  if (state === 'idle') return null

  const busy = state === 'switching' || state === 'wallet' || state === 'confirming'
  const title =
    state === 'switching'
      ? 'Switch to Arc Testnet in your wallet'
      : state === 'wallet'
        ? 'Confirm the receipt in your wallet'
        : state === 'confirming'
          ? 'Recording on Arc'
          : state === 'recorded'
            ? 'Receipt recorded on Arc'
            : state === 'skipped'
              ? 'Receipt not recorded'
              : 'Could not record the receipt'

  if (state === 'recorded') {
    return (
      <div className="glass-card flex items-center gap-2.5 rounded-2xl px-4 py-2.5" role="status">
        <Check className="size-4 shrink-0" style={{ color: 'var(--success)' }} />
        <span className="text-sm font-semibold">Receipt recorded on Arc</span>
        {hash && (
          <a
            href={buildTxExplorerUrl(ARC_CHAIN_ID, hash)}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex min-h-9 items-center gap-1 text-[0.84rem] font-medium"
            style={{ color: 'var(--accent)' }}
          >
            View transaction <ExternalLink className="size-3" />
          </a>
        )}
      </div>
    )
  }

  return (
    <div className="glass-card flex items-start gap-3 rounded-2xl p-4" role="status">
      <div
        className="flex size-9 shrink-0 items-center justify-center rounded-xl"
        style={{ background: 'var(--surface-muted)' }}
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <ReceiptText className="size-4" style={{ color: 'var(--muted)' }} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold">{title}</div>
        {state === 'wallet' && (
          <p className="mt-0.5 text-[0.84rem]" style={{ color: 'var(--muted)' }}>
            Only a prompt hash and your score are published and you pay gas in USDC with no other charge
          </p>
        )}
        {state === 'skipped' && (
          <p className="mt-0.5 text-[0.84rem]" style={{ color: 'var(--muted)' }}>
            Confirm the receipt to reveal your result
          </p>
        )}
        {state === 'error' && (
          <p className="mt-0.5 text-[0.84rem] text-pretty" style={{ color: 'var(--danger)' }}>
            {describeError(error)}
          </p>
        )}
        {(state === 'skipped' || state === 'error') && (
          <div className="mt-2 flex flex-wrap gap-2">
            <button onClick={onRetry} className="btn-primary min-h-11 rounded-xl px-4 text-sm font-semibold">
              Try again
            </button>
            {onSkip && (
              <button onClick={onSkip} className="btn-ghost min-h-11 rounded-xl px-4 text-sm font-semibold">
                Show result without receipt
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
