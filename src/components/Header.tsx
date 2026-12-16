import { ConnectKitButton } from 'connectkit'
import { ChevronDown, Copy, ExternalLink, History, Sparkles, Wallet } from 'lucide-react'
import { useAccount } from 'wagmi'
import { toast } from 'sonner'

interface HeaderProps {
  connected: boolean
  historyCount: number
  onOpenHistory: () => void
}

function WalletPill() {
  const { address } = useAccount()

  const copy = async () => {
    if (!address) return
    try {
      await navigator.clipboard.writeText(address)
      toast.success('Address copied')
    } catch {
      toast.error('Copy failed')
    }
  }

  return (
    <ConnectKitButton.Custom>
      {({ isConnected, show, truncatedAddress, ensName }) =>
        isConnected ? (
          <div className="flex items-center rounded-full" style={{ background: 'var(--surface-strong)', border: '1px solid var(--border)' }}>
            <button onClick={show} className="flex min-h-11 items-center gap-2 pl-4 pr-2 text-sm font-semibold tabular-nums">
              <span className="size-2 rounded-full" style={{ background: 'var(--success)' }} />
              {ensName ?? truncatedAddress}
            </button>
            <button onClick={() => void copy()} aria-label="Copy wallet address" className="grid size-11 place-items-center rounded-full" style={{ color: 'var(--muted)' }}>
              <Copy className="size-4" />
            </button>
          </div>
        ) : (
          <button onClick={show} className="btn-primary flex min-h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold">
            <Wallet className="size-4" />
            Connect wallet
          </button>
        )
      }
    </ConnectKitButton.Custom>
  )
}

export function Header({ connected, historyCount, onOpenHistory }: HeaderProps) {
  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      {connected && (
        <button onClick={onOpenHistory} className="btn-ghost flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold">
          <History className="size-4" />
          History
          {historyCount > 0 && (
            <span className="tabular-nums" style={{ color: 'var(--subtle)' }}>
              {historyCount}
            </span>
          )}
          <ChevronDown className="size-4" style={{ color: 'var(--subtle)' }} />
        </button>
      )}
      <a
        href="https://studio.arc.io/"
        target="_blank"
        rel="noopener noreferrer"
        className="btn-ghost hidden min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold sm:flex"
      >
        Arc Studio <ExternalLink className="size-3.5" />
      </a>
      <WalletPill />
    </div>
  )

  if (!connected) {
    return (
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="icon-tile flex size-10 items-center justify-center rounded-2xl">
            <Sparkles className="size-5" style={{ color: 'var(--accent)' }} />
          </div>
          <div className="leading-tight">
            <div className="display text-lg font-bold">Arc PromptLab</div>
            <div className="text-xs" style={{ color: 'var(--muted)' }}>
              Free for the community
            </div>
          </div>
        </div>
        {actions}
      </header>
    )
  }

  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div>
        <div className="display text-balance text-4xl font-bold sm:text-5xl">
          <span style={{ color: 'var(--accent)' }}>Arc</span> PromptLab
        </div>
        <p className="mt-2 max-w-xl text-pretty text-sm sm:text-base" style={{ color: 'var(--muted)' }}>
          Check your prompt and get a clearer and more effective version for your next build
        </p>
      </div>
      {actions}
    </header>
  )
}
