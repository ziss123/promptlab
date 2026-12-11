import { ConnectKitButton } from 'connectkit'
import { ExternalLink, History, Sparkles, Wallet } from 'lucide-react'

interface HeaderProps {
  connected: boolean
  historyCount: number
  onOpenHistory: () => void
}

export function Header({ connected, historyCount, onOpenHistory }: HeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <div className="flex size-10 items-center justify-center rounded-2xl" style={{ background: 'var(--accent)' }}>
          <Sparkles className="size-5 text-white" />
        </div>
        <div className="leading-tight">
          <div className="display text-lg font-bold">Arc PromptLab</div>
          <div className="text-xs" style={{ color: 'var(--muted)' }}>
            Free for the community
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {connected && (
          <button onClick={onOpenHistory} className="btn-ghost flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold">
            <History className="size-4" />
            <span className="hidden sm:inline">History</span>
            {historyCount > 0 && (
              <span className="tabular-nums" style={{ color: 'var(--subtle)' }}>
                {historyCount}
              </span>
            )}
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
        <ConnectKitButton.Custom>
          {({ isConnected, show, truncatedAddress, ensName }) => (
            <button onClick={show} className="btn-primary flex min-h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold">
              <Wallet className="size-4" />
              {isConnected ? (ensName ?? truncatedAddress) : 'Connect wallet'}
            </button>
          )}
        </ConnectKitButton.Custom>
      </div>
    </header>
  )
}
