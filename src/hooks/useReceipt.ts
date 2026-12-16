import { useCallback } from 'react'
import { keccak256, toBytes } from 'viem'
import { useAccount, useConfig, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { waitForTransactionReceipt } from 'wagmi/actions'
import { ARC_CHAIN_ID, RECEIPTS_ADDRESS, receiptsAbi } from '@/contracts/promptLabReceipts'
import { isUserRejection } from '@/lib/errors'
import type { EvaluationResult } from '@/lib/evaluation'

/**
 * How often to ask the chain whether the transaction landed. The library default is 4 seconds,
 * which can add several seconds of waiting on a chain that finalizes in under a second.
 */
const POLL_MS = 500

export type ReceiptState = 'idle' | 'switching' | 'wallet' | 'confirming' | 'recorded' | 'skipped' | 'error'

/** Publishes an evaluation receipt from the user's wallet. Gas only, no payment. */
export function useReceipt() {
  const config = useConfig()
  const { chainId } = useAccount()
  const { switchChainAsync, isPending: switching } = useSwitchChain()
  const write = useWriteContract()
  const confirmation = useWaitForTransactionReceipt({ hash: write.data, pollingInterval: POLL_MS })

  /** Resolves true only after the transaction is confirmed onchain. */
  const send = useCallback(
    async (prompt: string, result: EvaluationResult): Promise<boolean> => {
      if (!RECEIPTS_ADDRESS) return false
      write.reset()
      try {
        if (chainId !== ARC_CHAIN_ID) await switchChainAsync({ chainId: ARC_CHAIN_ID })
        const hash = await write.writeContractAsync({
          address: RECEIPTS_ADDRESS,
          abi: receiptsAbi,
          functionName: 'record',
          args: [keccak256(toBytes(prompt)), result.total, result.mode === 'arc-build' ? 1 : 0],
          chainId: ARC_CHAIN_ID,
        })
        const receipt = await waitForTransactionReceipt(config, { hash, chainId: ARC_CHAIN_ID, pollingInterval: POLL_MS })
        return receipt.status === 'success'
      } catch {
        // The failure is surfaced through `write.error` and the `state` below.
        return false
      }
    },
    [chainId, switchChainAsync, write, config],
  )

  const failure = write.error ?? confirmation.error
  let state: ReceiptState = 'idle'
  if (switching) state = 'switching'
  else if (write.isPending) state = 'wallet'
  else if (confirmation.isLoading) state = 'confirming'
  else if (confirmation.isSuccess) state = 'recorded'
  else if (failure) state = isUserRejection(failure) ? 'skipped' : 'error'

  return { state, hash: write.data, error: failure, send }
}
