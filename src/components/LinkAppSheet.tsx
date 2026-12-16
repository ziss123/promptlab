import { useMemo, useState } from 'react'
import { Check, ExternalLink, Link2, Loader2 } from 'lucide-react'
import { ARC_CHAIN_ID } from '@/contracts/promptLabReceipts'
import { LINKS_ADDRESS } from '@/contracts/promptLabBuildLinks'
import { briefHash, useLinkApp } from '@/hooks/useLinkApp'
import type { LinkRecord } from '@/hooks/useLinks'
import { describeError } from '@/lib/errors'
import type { EvaluationResult } from '@/lib/evaluation'
import { buildAddressExplorerUrl, buildTxExplorerUrl } from '@/onchain-facts'
import { Sheet } from './Sheet'

interface LinkAppSheetProps {
  open: boolean
  onClose: () => void
  result: EvaluationResult | null
  /** Links already published for this brief. */
  links: LinkRecord[]
  onLinked: (record: Omit<LinkRecord, 'id' | 'createdAt'>) => void
}

const short = (value: string) => `${value.slice(0, 8)}...${value.slice(-6)}`

const BUSY_TEXT = {
  checking: 'Checking the app on Arc Testnet',
  switching: 'Switch to Arc Testnet in your wallet',
  wallet: 'Confirm the link in your wallet',
  confirming: 'Recording on Arc',
} as const

export function LinkAppSheet({ open, onClose, result, links, onLinked }: LinkAppSheetProps) {
  const [appAddress, setAppAddress] = useState('')
  const link = useLinkApp(onLinked)
  const hash = useMemo(() => (result ? briefHash(result.improved) : null), [result])

  const busy = link.state === 'checking' || link.state === 'switching' || link.state === 'wallet' || link.state === 'confirming'

  const close = () => {
    link.reset()
    setAppAddress('')
    onClose()
  }

  return (
    <Sheet open={open} title="Link my app" onClose={close}>
      {!LINKS_ADDRESS || !result || !hash ? (
        <p className="py-6 text-center text-sm" style={{ color: 'var(--muted)' }}>
          Linking is not available yet
        </p>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-pretty" style={{ color: 'var(--muted)' }}>
            Built an app from this brief in Arc Studio and deployed it on Arc Testnet Link it here to leave a public record
          </p>

          <div className="glass-inner rounded-2xl p-3">
            <div className="text-xs font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
              Brief hash
            </div>
            <div className="mono mt-1 break-all text-xs">{hash}</div>
          </div>

          <div>
            <label htmlFor="app-address" className="text-xs font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
              App contract address
            </label>
            <input
              id="app-address"
              value={appAddress}
              onChange={(event) => setAppAddress(event.target.value)}
              placeholder="Paste the address of your deployed app"
              spellCheck={false}
              autoComplete="off"
              disabled={busy || link.state === 'linked'}
              className="glass-inner mono mt-1.5 min-h-12 w-full rounded-xl px-3 text-sm outline-none"
            />
          </div>

          <p className="text-xs text-pretty" style={{ color: 'var(--subtle)' }}>
            This is a claim and not proof that Arc Studio generated the app Only a hash of the brief is published and never its text
          </p>

          {link.state !== 'linked' && (
            <button
              onClick={() => void link.submit(result.improved, appAddress, result)}
              disabled={busy || appAddress.trim().length < 42}
              className="btn-primary flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Link2 className="size-4" />}
              {busy ? BUSY_TEXT[link.state as keyof typeof BUSY_TEXT] : link.state === 'error' ? 'Try again' : 'Link app'}
            </button>
          )}

          {link.state === 'error' && (
            <p className="text-sm text-pretty" role="alert" style={{ color: 'var(--danger)' }}>
              {describeError(link.error)}
            </p>
          )}

          {link.state === 'linked' && (
            <div className="glass-inner rounded-2xl p-4" role="status">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Check className="size-4" style={{ color: 'var(--success)' }} /> App linked on Arc
              </div>
              <p className="mt-1 text-xs text-pretty" style={{ color: 'var(--muted)' }}>
                {link.ownerVerified
                  ? 'Owner confirmed since your wallet is the owner of this app'
                  : 'Owner not confirmed since the app does not report your wallet as its owner'}
              </p>
              {link.hash && (
                <a
                  href={buildTxExplorerUrl(ARC_CHAIN_ID, link.hash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium"
                  style={{ color: 'var(--accent)' }}
                >
                  View transaction <ExternalLink className="size-3" />
                </a>
              )}
            </div>
          )}

          {links.length > 0 && (
            <div>
              <div className="mb-2 text-xs font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
                Already linked
              </div>
              <ul className="space-y-2">
                {links.map((item) => (
                  <li key={item.id} className="glass-inner flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm">
                    <a
                      href={buildAddressExplorerUrl(ARC_CHAIN_ID, item.app)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mono inline-flex items-center gap-1 text-xs"
                      style={{ color: 'var(--accent)' }}
                    >
                      {short(item.app)} <ExternalLink className="size-3" />
                    </a>
                    <span className="text-xs" style={{ color: item.ownerVerified ? 'var(--success)' : 'var(--subtle)' }}>
                      {item.ownerVerified ? 'Owner confirmed' : 'Owner not confirmed'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Sheet>
  )
}
