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
            <button onClick={show} className="flex min-h-10 items-center gap-2 pl-3.5 pr-2 text-sm font-semibold tabular-nums">
              <span className="size-2 rounded-full" style={{ background: 'var(--success)' }} />
              {ensName ?? truncatedAddress}
            </button>
            <button onClick={() => void copy()} aria-label="Copy wallet address" className="grid size-10 place-items-center rounded-full" style={{ color: 'var(--muted)' }}>
              <Copy className="size-4" />
            </button>
          </div>
        ) : (
          <button onClick={show} className="btn-primary flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold">
            <Wallet className="size-4" />
            Connect wallet
          </button>
        )
      }
    </ConnectKitButton.Custom>
  )
}

export function Header({ connected, historyCount, onOpenHistory }: HeaderProps) {
  return (
    <header className="app-bar sticky top-0 z-40">
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="icon-tile flex size-9 items-center justify-center rounded-xl">
            <Sparkles className="size-4" style={{ color: 'var(--accent)' }} />
          </div>
          <div className="leading-tight">
            <div className="display text-lg font-bold">
              <span style={{ color: 'var(--accent)' }}>Arc</span> PromptLab
            </div>
            {!connected && (
              <div className="text-xs" style={{ color: 'var(--muted)' }}>
                Free for the community
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {connected && (
            <button onClick={onOpenHistory} className="btn-ghost flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold">
              <History className="size-4" />
              <span className="hidden sm:inline">History</span>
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
            className="btn-ghost hidden min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold sm:flex"
          >
            Arc Studio <ExternalLink className="size-3.5" />
          </a>
          <WalletPill />
        </div>
      </div>
    </header>
  )
}
