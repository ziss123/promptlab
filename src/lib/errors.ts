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

/** Turns wallet and API errors into short, human text. */
export function describeError(error: unknown): string {
  const e = (error ?? {}) as ErrorLike
  const text = `${e.shortMessage ?? ''} ${e.message ?? ''}`.toLowerCase()
  if (isUserRejection(error)) return 'Cancelled in your wallet'
  if (text.includes('insufficient funds') || text.includes('exceeds balance')) {
    return 'Not enough USDC for gas so use Get test USDC in the Arc Studio sidebar'
  }
  if (text.includes('reverted')) return 'The contract rejected the transaction'
  if (text.includes('network') || text.includes('timeout') || text.includes('failed to fetch')) {
    return 'Network issue so check your connection and retry'
  }
  return e.message && e.message.length < 140 ? e.message : 'Something went wrong'
}
