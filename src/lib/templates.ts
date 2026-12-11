import type { EvalMode } from './evaluation'

export interface PromptTemplate {
  id: string
  title: string
  blurb: string
  mode: EvalMode
  prompt: string
}

/**
 * Rough starting ideas. Users score and improve them, which is the point of the app.
 * The Arc Studio list follows the kinds of apps Arc documents as common starting points
 * (wallet and USDC transfers, checkout, prediction market, bridge, onchain profile)
 * plus popular payment patterns.
 */
export const TEMPLATES: PromptTemplate[] = [
  {
    id: 'usdc-wallet',
    title: 'USDC wallet',
    blurb: 'Balance and send',
    mode: 'arc-build',
    prompt: 'Build a wallet app where a user connects a wallet and sees a USDC balance and sends USDC to another address',
  },
  {
    id: 'checkout',
    title: 'USDC checkout',
    blurb: 'Pay for an order',
    mode: 'arc-build',
    prompt: 'Create a USDC checkout where a customer pays for an order and sees the payment status',
  },
  {
    id: 'prediction',
    title: 'Prediction market',
    blurb: 'Stake on an outcome',
    mode: 'arc-build',
    prompt: 'Build a prediction market where users stake USDC on the outcome of a question and winners claim the pot',
  },
  {
    id: 'bridge',
    title: 'Crosschain bridge',
    blurb: 'Move USDC to Arc',
    mode: 'arc-build',
    prompt: 'Create a bridge app that moves USDC from another chain to Arc',
  },
  {
    id: 'profile',
    title: 'Onchain profile',
    blurb: 'Public page with tips',
    mode: 'arc-build',
    prompt: 'Build an onchain profile page where visitors can send USDC tips to the owner',
  },
  {
    id: 'tip-jar',
    title: 'USDC tip jar',
    blurb: 'Fans send USDC to a creator',
    mode: 'arc-build',
    prompt: 'Build a tip jar app where fans send USDC to a creator',
  },
  {
    id: 'escrow',
    title: 'Freelance escrow',
    blurb: 'Lock funds until delivery',
    mode: 'arc-build',
    prompt: 'Create an escrow app where a buyer locks USDC for a freelancer and releases it on delivery',
  },
  {
    id: 'swap',
    title: 'Stablecoin swap',
    blurb: 'USDC and EURC',
    mode: 'arc-build',
    prompt: 'Create a swap app that converts between USDC and EURC with a clear rate preview',
  },
  {
    id: 'payment-link',
    title: 'Payment link',
    blurb: 'Request money by link',
    mode: 'arc-build',
    prompt: 'Build an app where I create a payment request link and a friend opens it to pay me in USDC',
  },
  {
    id: 'raffle',
    title: 'Weekly raffle',
    blurb: 'Entry fee and one winner',
    mode: 'arc-build',
    prompt: 'Make a weekly raffle where players pay a USDC entry and one winner takes the pot',
  },
  {
    id: 'tickets',
    title: 'Event tickets',
    blurb: 'Sell and show tickets',
    mode: 'arc-build',
    prompt: 'Build an event ticket shop that sells tickets for USDC and shows the tickets I own',
  },
  {
    id: 'split',
    title: 'Bill splitter',
    blurb: 'Share a cost with friends',
    mode: 'arc-build',
    prompt: 'Create an app that splits a bill between friends and collects USDC from each of them',
  },
  {
    id: 'platformer',
    title: '2D platformer',
    blurb: 'A classic game idea',
    mode: 'prompt',
    prompt: 'Create a 2D platformer game',
  },
  {
    id: 'explain',
    title: 'Explain a topic',
    blurb: 'Teach something simply',
    mode: 'prompt',
    prompt: 'Explain blockchain to a beginner',
  },
  {
    id: 'landing',
    title: 'Landing page copy',
    blurb: 'Marketing text',
    mode: 'prompt',
    prompt: 'Write a landing page for a crypto wallet',
  },
  {
    id: 'summary',
    title: 'Summarize a document',
    blurb: 'Short and clear',
    mode: 'prompt',
    prompt: 'Summarize a long article into key points for a busy reader',
  },
]
