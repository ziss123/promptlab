import { useCallback } from 'react'
import { keccak256, toBytes } from 'viem'
import { useAccount, useConfig, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'
import { getPublicClient, waitForTransactionReceipt } from 'wagmi/actions'
import { ARC_CHAIN_ID, RECEIPTS_ADDRESS, receiptsAbi } from '@/contracts/promptLabReceipts'
import { isUnsupportedRpcMethod, isUserRejection } from '@/lib/errors'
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
  const { address, chainId } = useAccount()
  const { switchChainAsync, isPending: switching } = useSwitchChain()
  const write = useWriteContract()
  const confirmation = useWaitForTransactionReceipt({ hash: write.data, pollingInterval: POLL_MS })

  /** Resolves true only after the transaction is confirmed onchain. */
  const send = useCallback(
    async (prompt: string, result: EvaluationResult): Promise<boolean> => {
      if (!RECEIPTS_ADDRESS) return false
      const contract = RECEIPTS_ADDRESS
      write.reset()
      try {
        if (chainId !== ARC_CHAIN_ID) await switchChainAsync({ chainId: ARC_CHAIN_ID })
        const args = [keccak256(toBytes(prompt)), result.total, result.mode === 'arc-build' ? 1 : 0] as const
        const submit = (gas?: bigint) =>
          write.writeContractAsync({
            address: contract,
            abi: receiptsAbi,
            functionName: 'record',
            args,
            chainId: ARC_CHAIN_ID,
            ...(gas ? { gas } : {}),
          })

        let hash: `0x${string}`
        try {
          hash = await submit()
        } catch (error) {
          // The public Arc node does not support every optional call a wallet may make while it
          // prepares a transaction. Retry once with the gas limit decided here, so the wallet
          // has less to ask the node.
          if (!isUnsupportedRpcMethod(error) || !address) throw error
          const estimate = await getPublicClient(config, { chainId: ARC_CHAIN_ID })?.estimateContractGas({
            address: contract,
            abi: receiptsAbi,
            functionName: 'record',
            args,
            account: address,
          })
          if (!estimate) throw error
          hash = await submit((estimate * 12n) / 10n)
        }
        const receipt = await waitForTransactionReceipt(config, { hash, chainId: ARC_CHAIN_ID, pollingInterval: POLL_MS })
        return receipt.status === 'success'
      } catch {
        // The failure is surfaced through `write.error` and the `state` below.
        return false
      }
    },
    [address, chainId, switchChainAsync, write, config],
  )

  /**
   * Moves the wallet to Arc Testnet ahead of time. Called when evaluation starts so the network
   * switch happens while the score is being computed instead of after it.
   */
  const prepare = useCallback(async () => {
    if (!RECEIPTS_ADDRESS || chainId === ARC_CHAIN_ID) return
    try {
      await switchChainAsync({ chainId: ARC_CHAIN_ID })
    } catch {
      // Not fatal: the receipt step asks again if the wallet is still on another network.
    }
  }, [chainId, switchChainAsync])

  const failure = write.error ?? confirmation.error
  let state: ReceiptState = 'idle'
  if (switching) state = 'switching'
  else if (write.isPending) state = 'wallet'
  else if (confirmation.isLoading) state = 'confirming'
  else if (confirmation.isSuccess) state = 'recorded'
  else if (failure) state = isUserRejection(failure) ? 'skipped' : 'error'

  return { state, hash: write.data, error: failure, send, prepare }
}
