## Implementation Plan: PromptLab dashboard redesign

### Summary
Restyle the connected workspace to match the reference mockup: lavender canvas, white cards, indigo primary, three column dashboard. Behaviour stays the same (modes, evaluation, receipt hold, history). Landing page keeps its structure and inherits the new tokens.

### Architecture
- Frontend only. No contract or API change.
- Layout (xl): Your Prompt | Improved Prompt | right rail (Prompt Score, Recent Activity, Tips). Quick Templates spans the first two columns below.
- Layout (lg): two columns then the rail as a row. Mobile: single column in order editor, improved, score, activity, tips, templates.
- Copy follows the existing rule: no periods or commas in UI text.

### Files to Create/Modify
1. src/index.css: lavender and indigo tokens, white card, gradient primary button, soft button, title gradient.
2. src/components/Header.tsx: large "Arc PromptLab" title with gradient "Arc", History with chevron, Arc Studio link, dark wallet pill with copy address.
3. src/components/PromptEditor.tsx: "Your Prompt" card, Try an example, compact mode switch, tip line, counter, Evaluate Prompt button.
4. src/components/TemplatesCard.tsx (new): Quick Templates grid with icons, More Templates expands the list. Replaces the chips inside the editor.
5. src/components/ImprovedCard.tsx (new, replaces ImprovedPrompt): empty, loading, locked and result states, Copy at top right, missing chips, Evaluate again, Open Arc Studio.
6. src/components/ScorePanel.tsx (new, replaces ScoreCard, DimensionBars, ResultPanel): ring with 0/100, legend with four dimension values and notes, quick fixes, engine label.
7. src/components/ActivityCard.tsx (new): latest three history items with relative time, View all opens History.
8. src/components/TipsCard.tsx (new): three checks and a footer chip.
9. src/components/ReceiptStatus.tsx: restyle only.
10. src/App.tsx: new grid and wiring.
11. Delete src/components/ResultPanel.tsx, ScoreCard.tsx, DimensionBars.tsx, ImprovedPrompt.tsx.

### Build Sequence
1. Tokens and Header.
2. PromptEditor and TemplatesCard.
3. ImprovedCard and ScorePanel.
4. ActivityCard, TipsCard, ReceiptStatus.
5. App grid, remove old components.
6. Lint, typecheck, build, punctuation check.

### Done When
- [ ] Connected view matches the mockup structure on wide screens and stacks cleanly on mobile.
- [ ] Locked state, receipt retry and skip, history, copy and Open Arc Studio all still work.
- [ ] No fabricated values: score shows 0 and dashes until a real result exists.
- [ ] Lint and typecheck pass and the build succeeds.
