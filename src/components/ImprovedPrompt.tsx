import { useState } from 'react'
import { Check, Copy, ExternalLink, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import type { EvalMode } from '@/lib/evaluation'

const ARC_STUDIO_URL = 'https://studio.arc.io/'

interface ImprovedPromptProps {
  improved: string
  mode: EvalMode
  onUseAsPrompt: (text: string) => void
}

export function ImprovedPrompt({ improved, mode, onUseAsPrompt }: ImprovedPromptProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(improved)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Copy failed so select the text and copy it by hand')
    }
  }

  return (
    <div className="glass-inner rounded-2xl p-4">
      <h3 className="display text-base font-semibold">{mode === 'arc-build' ? 'Arc Studio build brief' : 'Improved prompt'}</h3>
      <pre className="mono mt-3 max-h-[26rem] overflow-auto whitespace-pre-wrap rounded-xl p-3 text-[13px] leading-relaxed" style={{ background: 'rgba(18,45,69,0.05)' }}>
        {improved}
      </pre>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button onClick={() => void copy()} className="btn-primary flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? 'Copied' : 'Copy prompt'}
        </button>
        <button onClick={() => onUseAsPrompt(improved)} className="btn-ghost flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold">
          <RefreshCw className="size-4" /> Evaluate again
        </button>
      </div>
      {mode === 'arc-build' && (
        <a
          href={ARC_STUDIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost mt-2 flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold"
        >
          Open Arc Studio and paste it there <ExternalLink className="size-4" />
        </a>
      )}
    </div>
  )
}
