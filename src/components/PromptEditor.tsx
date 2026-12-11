import { Loader2, Wand2 } from 'lucide-react'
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
  const templates = TEMPLATES.filter((t) => t.mode === mode)

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6">
      <h1 className="display text-balance text-2xl font-bold sm:text-3xl">Evaluate your prompt</h1>
      <p className="mt-1 max-w-prose text-pretty text-sm" style={{ color: 'var(--muted)' }}>
        Get a score and see what is missing then copy a stronger version
      </p>

      <div role="tablist" aria-label="Evaluation mode" className="mt-5 grid grid-cols-2 gap-1 rounded-2xl p-1" style={{ background: 'var(--surface-muted)' }}>
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => onModeChange(m.id)}
            className="min-h-11 rounded-xl px-3 text-sm font-semibold transition-colors"
            style={mode === m.id ? { background: '#fff', color: 'var(--ink)', boxShadow: '0 1px 6px rgba(18,45,69,0.12)' } : { color: 'var(--muted)' }}
          >
            {m.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs" style={{ color: 'var(--subtle)' }}>
        {MODES.find((m) => m.id === mode)?.hint}
      </p>

      <div className="glass-inner mt-4 rounded-2xl p-4">
        <label htmlFor="prompt" className="sr-only">
          Your prompt
        </label>
        <textarea
          id="prompt"
          value={prompt}
          maxLength={MAX_PROMPT_CHARS}
          onChange={(event) => onPromptChange(event.target.value)}
          placeholder={mode === 'arc-build' ? 'Build a tip jar app where fans send USDC to a creator' : 'Create a 2D platformer game'}
          rows={9}
          className="w-full resize-none bg-transparent text-base leading-relaxed outline-none placeholder:text-slate-400"
        />
        <div className="mt-1 flex items-center justify-between text-xs tabular-nums" style={{ color: 'var(--subtle)' }}>
          <span>Never paste secrets or private keys</span>
          <span>
            {prompt.length}/{MAX_PROMPT_CHARS}
          </span>
        </div>
      </div>

      <button
        onClick={onSubmit}
        disabled={busy || prompt.trim().length < 3}
        className="btn-primary mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold"
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
        {busy ? 'Evaluating' : 'Evaluate prompt'}
      </button>

      <div className="mt-6">
        <div className="mb-2 text-xs font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
          Start from an idea
        </div>
        <div className="flex flex-wrap gap-2">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => onPromptChange(template.prompt)}
              title={template.blurb}
              className="btn-ghost min-h-11 rounded-full px-4 text-sm font-medium"
            >
              {template.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
