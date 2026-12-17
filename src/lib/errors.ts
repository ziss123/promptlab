interface ErrorLike {
  code?: number
  message?: string
  shortMessage?: string
  name?: string
}

export function isUserRejection(error: unknown): boolean {
  const e = (error ?? {}) as ErrorLike
  const text = `${e.shortMessage ?? ''} ${e.message ?? ''}`.toLowerCase()
  return e.code === 4001 || e.name === 'UserRejectedRequestError' || text.includes('user rejected') || text.includes('user denied')
}

/**
 * The public Arc Testnet node answers some optional wallet calls (access lists, tracing,
 * simulation) with "method not supported". That comes from the wallet, not from this app.
 */
export function isUnsupportedRpcMethod(error: unknown): boolean {
  const e = (error ?? {}) as ErrorLike
  const text = `${e.shortMessage ?? ''} ${e.message ?? ''}`.toLowerCase()
  return text.includes('method not supported') || text.includes('method not found')
}

/** Turns wallet and API errors into short, human text. */
export function describeError(error: unknown): string {
  const e = (error ?? {}) as ErrorLike
  const text = `${e.shortMessage ?? ''} ${e.message ?? ''}`.toLowerCase()
  if (isUserRejection(error)) return 'Cancelled in your wallet'
  if (isUnsupportedRpcMethod(error)) {
    return 'Your wallet asked the Arc Testnet node for something it does not support so try again'
  }
  if (text.includes('insufficient funds') || text.includes('exceeds balance')) {
    return 'Not enough USDC for gas so use Get test USDC in the Arc Studio sidebar'
  }
  if (text.includes('reverted')) return 'The contract rejected the transaction'
  if (text.includes('network') || text.includes('timeout') || text.includes('failed to fetch')) {
    return 'Network issue so check your connection and retry'
  }
  return e.message && e.message.length < 140 ? e.message : 'Something went wrong'
}
