import { useState } from 'react'
import { ArrowRight, Lightbulb, Loader2, PenLine, ShieldAlert, Sparkles } from 'lucide-react'
import { MAX_PROMPT_CHARS, type EvalMode } from '@/lib/evaluation'
import { TEMPLATES } from '@/lib/templates'

interface PromptEditorProps {
  prompt: string
  mode: EvalMode
  busy: boolean
  onPromptChange: (value: string) => void
  onModeChange: (mode: EvalMode) => void
  onSubmit: () => void
}

const MODES: { id: EvalMode; label: string; hint: string }[] = [
  { id: 'prompt', label: 'Any prompt', hint: 'Improve a prompt for any AI tool' },
  { id: 'arc-build', label: 'Build on Arc Studio', hint: 'Get a brief to paste into Arc Studio and build an app' },
]

export function PromptEditor({ prompt, mode, busy, onPromptChange, onModeChange, onSubmit }: PromptEditorProps) {
  const [exampleIndex, setExampleIndex] = useState(0)
  const examples = TEMPLATES.filter((t) => t.mode === mode)

  const tryExample = () => {
    const next = examples[exampleIndex % examples.length]
    if (next) onPromptChange(next.prompt)
    setExampleIndex((index) => index + 1)
  }

  return (
    <section className="glass-card flex flex-col rounded-3xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="icon-tile flex size-10 items-center justify-center rounded-xl">
            <PenLine className="size-5" style={{ color: 'var(--accent)' }} />
          </div>
          <h2 className="display text-lg font-semibold">Your Prompt</h2>
        </div>
        <button onClick={tryExample} className="btn-ghost flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold">
          <Sparkles className="size-4" style={{ color: 'var(--accent)' }} />
          Try an example
        </button>
      </div>

      <div role="tablist" aria-label="Evaluation mode" className="mt-4 grid grid-cols-2 gap-1 rounded-2xl p-1" style={{ background: 'rgba(255,255,255,0.4)' }}>
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => onModeChange(m.id)}
            className="min-h-11 rounded-xl px-3 text-sm font-semibold transition-colors"
            style={mode === m.id ? { background: 'var(--surface-strong)', color: 'var(--ink)', boxShadow: '0 0 0 1px var(--border-strong)' } : { color: 'var(--muted)' }}
          >
            {m.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs" style={{ color: 'var(--subtle)' }}>
        {MODES.find((m) => m.id === mode)?.hint}
      </p>

      <div className="glass-inner mt-3 flex flex-col rounded-2xl">
        <label htmlFor="prompt" className="sr-only">
          Your prompt
        </label>
        <textarea
          id="prompt"
          value={prompt}
          maxLength={MAX_PROMPT_CHARS}
          onChange={(event) => onPromptChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !busy && prompt.trim().length >= 3) {
              event.preventDefault()
              onSubmit()
            }
          }}
          placeholder={
            mode === 'arc-build'
              ? 'Paste your prompt here or describe your idea\n\nFor example Create a fun 3D racing game on Arc with USDC rewards'
              : 'Paste your prompt here or describe your idea\n\nFor example Create a 2D platformer game'
          }
          className="h-52 w-full resize-none overflow-auto bg-transparent p-4 text-base leading-relaxed outline-none"
        />
        {prompt.trim().length === 0 && (
          <div className="flex flex-wrap items-center gap-1.5 px-4 pb-3">
            <span className="text-[0.84rem] font-semibold" style={{ color: 'var(--muted)' }}>
              Start from
            </span>
            {examples.slice(0, 4).map((example) => (
              <button
                key={example.id}
                onClick={() => onPromptChange(example.prompt)}
                className="rounded-full px-3 py-1.5 text-[0.84rem] font-medium transition-colors hover:brightness-95"
                style={{ background: 'var(--surface-strong)', color: 'var(--ink-2)', boxShadow: '0 0 0 1px var(--border)' }}
              >
                {example.title}
              </button>
            ))}
          </div>
        )}
        <div className="shrink-0 space-y-1.5 px-4 pb-3 pt-3 text-[0.84rem]" style={{ color: 'var(--muted)', borderTop: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-1.5">
              <Lightbulb className="size-3.5 shrink-0" />
              <span className="truncate">Be specific about your goal and audience</span>
            </span>
            <span className="shrink-0 tabular-nums">
              {prompt.length}/{MAX_PROMPT_CHARS}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="size-3.5 shrink-0" />
            Never paste secrets or private keys
          </div>
        </div>
      </div>

      <button
        onClick={onSubmit}
        disabled={busy || prompt.trim().length < 3}
        className="btn-primary mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold"
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
        {busy ? 'Evaluating' : 'Evaluate Prompt'}
        {!busy && <ArrowRight className="size-4" />}
      </button>
    </section>
  )
}
